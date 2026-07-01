import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.110.0";
import { Database } from "../database.types.ts";
import {
  createGuildSchema,
  joinGuildSchema,
  leaveGuildSchema,
  manageGuildSchema,
  MAX_GUILD_MEMBERS,
} from "./schema.ts";

const ALLOWED_ORIGINS = [
  "https://glif.foo",
  "http://localhost:8080",
  "http://localhost:3000",
];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get("origin");
  const allowed = (origin && ALLOWED_ORIGINS.includes(origin)) ? origin : "https://glif.foo";

  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
}

// Rate limit simples in-memory (por Isolate). Mesmo padrão de player-stats:
// best-effort, x-forwarded-for confiável apenas atrás do proxy de borda.
const rateLimitCache = new Map<string, { count: number; timestamp: number }>();
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_SWEEP_EVERY = 200;
let _rateLimitChecks = 0;

function firstForwardedIp(header: string): string {
  return header.split(",")[0].trim();
}

function sweepExpiredRateLimits(now: number) {
  for (const [key, record] of rateLimitCache) {
    if (now - record.timestamp > RATE_LIMIT_WINDOW_MS) {
      rateLimitCache.delete(key);
    }
  }
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  _rateLimitChecks++;
  if (_rateLimitChecks % RATE_LIMIT_SWEEP_EVERY === 0) {
    sweepExpiredRateLimits(now);
  }
  const record = rateLimitCache.get(ip);
  if (!record) {
    rateLimitCache.set(ip, { count: 1, timestamp: now });
    return false;
  }
  if (now - record.timestamp > RATE_LIMIT_WINDOW_MS) {
    rateLimitCache.set(ip, { count: 1, timestamp: now });
    return false;
  }
  record.count++;
  return record.count > RATE_LIMIT_MAX;
}

function getSaoPauloDate(date: Date): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return new Date(Date.UTC(year, month - 1, day));
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// Domingo a sábado da semana corrente (fuso São Paulo), como nas screenshots
// do glyph.today ("29 de jun. – 5 de jul.").
function currentWeekRange(now: Date): { start: string; end: string } {
  const today = getSaoPauloDate(now);
  const sunday = new Date(today);
  sunday.setUTCDate(today.getUTCDate() - today.getUTCDay());
  const saturday = new Date(sunday);
  saturday.setUTCDate(sunday.getUTCDate() + 6);
  return { start: isoDate(sunday), end: isoDate(saturday) };
}

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem caracteres ambíguos
  let code = "";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  for (let i = 0; i < 8; i++) code += chars[bytes[i] % chars.length];
  return code;
}

// Categoria + pontos do torneio, derivados de game_history (sem coluna
// nova): Golden(1ª tentativa, sem chave)=+4, Sharp(2)=+3, Solved(3)=+2,
// Clutch(4)=+1, Fail=0; usar chave=-2.
type ResultRow = { user_id: string | null; attempts: number | null; won: boolean | null; used_key: boolean | null };

function scoreRow(row: ResultRow): number {
  if (!row.won) return 0;
  let pts = 0;
  if (row.attempts === 1) pts = 4;
  else if (row.attempts === 2) pts = 3;
  else if (row.attempts === 3) pts = 2;
  else if (row.attempts === 4) pts = 1;
  if (row.used_key) pts -= 2;
  return pts;
}

function categoryOf(row: ResultRow): string {
  if (!row.won) return "fail";
  if (row.attempts === 1) return "golden";
  if (row.attempts === 2) return "sharp";
  if (row.attempts === 3) return "solved";
  if (row.attempts === 4) return "clutch";
  return "fail";
}

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const forwardedFor = req.headers.get("x-forwarded-for");
  const clientIp = forwardedFor ? firstForwardedIp(forwardedFor) : "unknown";
  if (clientIp !== "unknown" && checkRateLimit(clientIp)) {
    return new Response(JSON.stringify({ error: "Too Many Requests" }), {
      status: 429,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabaseAdmin = createClient<Database>(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get("Authorization");
    const url = new URL(req.url);
    const pathname = url.pathname.split("/").pop();

    const requireUser = async () => {
      if (!authHeader) return null;
      const { data: { user } } = await createClient(
        supabaseUrl,
        Deno.env.get("SUPABASE_ANON_KEY") || "",
        {
          global: { headers: { Authorization: authHeader } },
          auth: { persistSession: false, autoRefreshToken: false },
        },
      ).auth.getUser();
      return user;
    };

    const user = await requireUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    // Guilds exige conta vinculada (não-anônima) — evita "sock puppet"
    // anônimo se autovotando no torneio e mantém convites significativos.
    if (user.is_anonymous) {
      return new Response(JSON.stringify({ error: "Conecte sua conta para usar Guilds." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = user.id;
    const userEmail = user.email ?? null;

    // ── GET /list ──
    if (req.method === "GET" && pathname === "list") {
      const { data: memberships } = await supabaseAdmin
        .from("guild_members")
        .select("guild_id")
        .eq("user_id", userId);

      const guildIds = (memberships || []).map((m) => m.guild_id);
      if (guildIds.length === 0) {
        return new Response(JSON.stringify({ guilds: [] }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      const { data: guilds, error } = await supabaseAdmin
        .from("guilds")
        .select("id, name, emoji, invite_code, owner_id")
        .in("id", guildIds);
      if (error) throw error;

      const { data: counts } = await supabaseAdmin
        .from("guild_members")
        .select("guild_id")
        .in("guild_id", guildIds);
      const memberCounts: Record<string, number> = {};
      (counts || []).forEach((c) => {
        memberCounts[c.guild_id] = (memberCounts[c.guild_id] || 0) + 1;
      });

      const result = (guilds || []).map((g) => ({
        id: g.id,
        name: g.name,
        emoji: g.emoji,
        invite_code: g.invite_code,
        is_owner: g.owner_id === userId,
        member_count: memberCounts[g.id] || 0,
      }));

      return new Response(JSON.stringify({ guilds: result }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ── GET /:id (detalhe + standings + today's results) ──
    // Distingue de /list pelo formato: guild_id é sempre um uuid.
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (req.method === "GET" && pathname && UUID_RE.test(pathname)) {
      const guildId = pathname;

      const { data: membership } = await supabaseAdmin
        .from("guild_members")
        .select("user_id")
        .eq("guild_id", guildId)
        .eq("user_id", userId)
        .maybeSingle();
      if (!membership) {
        return new Response(JSON.stringify({ error: "Você não é membro desta guild" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: guild, error: guildErr } = await supabaseAdmin
        .from("guilds")
        .select("id, name, emoji, invite_code, owner_id, created_at")
        .eq("id", guildId)
        .single();
      if (guildErr) throw guildErr;

      const { data: members, error: membersErr } = await supabaseAdmin
        .from("guild_members")
        .select("user_id, joined_at")
        .eq("guild_id", guildId);
      if (membersErr) throw membersErr;

      const memberIds = (members || []).map((m) => m.user_id);

      // E-mails só são visíveis para quem já está na guild (não vaza para
      // não-membros), via Admin API — game_history/user_stats não guardam PII.
      const memberEmails: Record<string, string | null> = {};
      await Promise.all(
        memberIds.map(async (id) => {
          if (id === userId) {
            memberEmails[id] = userEmail;
            return;
          }
          const { data } = await supabaseAdmin.auth.admin.getUserById(id);
          memberEmails[id] = data?.user?.email ?? null;
        }),
      );

      const { start, end } = currentWeekRange(new Date());

      const { data: weekRows, error: weekErr } = await supabaseAdmin
        .from("game_history")
        .select("user_id, attempts, won, used_key, puzzle_date")
        .in("user_id", memberIds)
        .eq("is_archive", false)
        .eq("suspicious", false)
        .gte("puzzle_date", start)
        .lte("puzzle_date", end);
      if (weekErr) throw weekErr;

      const standingsMap: Record<string, number> = {};
      memberIds.forEach((id) => (standingsMap[id] = 0));
      (weekRows || []).forEach((row) => {
        if (!row.user_id) return;
        standingsMap[row.user_id] = (standingsMap[row.user_id] || 0) + scoreRow(row);
      });

      const standings = memberIds
        .map((id) => ({ user_id: id, email: memberEmails[id], points: standingsMap[id] || 0 }))
        .sort((a, b) => b.points - a.points)
        .map((s, i) => ({ ...s, rank: i + 1 }));

      const today = isoDate(getSaoPauloDate(new Date()));
      const { data: todayRows, error: todayErr } = await supabaseAdmin
        .from("game_history")
        .select("user_id, attempts, won, used_key")
        .in("user_id", memberIds)
        .eq("is_archive", false)
        .eq("suspicious", false)
        .eq("puzzle_date", today);
      if (todayErr) throw todayErr;

      const validTodayRows = (todayRows || []).filter(
        (r): r is typeof r & { user_id: string } => r.user_id !== null,
      );
      const playedToday = new Set(validTodayRows.map((r) => r.user_id));
      const todayResults = validTodayRows.map((row) => ({
        user_id: row.user_id,
        email: memberEmails[row.user_id],
        category: categoryOf(row),
        attempts: row.attempts,
      }));
      const notPlayedYet = memberIds
        .filter((id) => !playedToday.has(id))
        .map((id) => ({ user_id: id, email: memberEmails[id] }));

      return new Response(JSON.stringify({
        guild: {
          id: guild.id,
          name: guild.name,
          emoji: guild.emoji,
          invite_code: guild.invite_code,
          owner_id: guild.owner_id,
          is_owner: guild.owner_id === userId,
        },
        members: (members || []).map((m) => ({
          user_id: m.user_id,
          email: memberEmails[m.user_id],
          joined_at: m.joined_at,
        })),
        week: { start, end },
        standings,
        today_results: todayResults,
        not_played_yet: notPlayedYet,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // BODY necessário para os POSTs
    const body = await req.json();

    // ── POST /create ──
    if (req.method === "POST" && pathname === "create") {
      const parsed = createGuildSchema.safeParse(body);
      if (!parsed.success) {
        return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      let inviteCode = generateInviteCode();
      // Colisão é extremamente improvável (33^8 combinações), mas tenta de
      // novo algumas vezes antes de desistir, em vez de falhar a request.
      for (let attempt = 0; attempt < 5; attempt++) {
        const { data: existing } = await supabaseAdmin
          .from("guilds")
          .select("id")
          .eq("invite_code", inviteCode)
          .maybeSingle();
        if (!existing) break;
        inviteCode = generateInviteCode();
      }

      const { data: guild, error } = await supabaseAdmin
        .from("guilds")
        .insert({
          name: parsed.data.name,
          emoji: parsed.data.emoji || "🎯",
          invite_code: inviteCode,
          owner_id: userId,
        })
        .select("id, name, emoji, invite_code, owner_id")
        .single();
      if (error) throw error;

      const { error: memberErr } = await supabaseAdmin
        .from("guild_members")
        .insert({ guild_id: guild.id, user_id: userId });
      if (memberErr) throw memberErr;

      return new Response(JSON.stringify({ guild }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ── POST /join ──
    if (req.method === "POST" && pathname === "join") {
      const parsed = joinGuildSchema.safeParse(body);
      if (!parsed.success) {
        return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: guild, error: guildErr } = await supabaseAdmin
        .from("guilds")
        .select("id")
        .eq("invite_code", parsed.data.invite_code.toUpperCase())
        .maybeSingle();
      if (guildErr) throw guildErr;
      if (!guild) {
        return new Response(JSON.stringify({ error: "Código de convite inválido" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { count, error: countErr } = await supabaseAdmin
        .from("guild_members")
        .select("*", { count: "exact", head: true })
        .eq("guild_id", guild.id);
      if (countErr) throw countErr;
      if ((count ?? 0) >= MAX_GUILD_MEMBERS) {
        return new Response(JSON.stringify({ error: "Esta guild já está cheia" }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: insertErr } = await supabaseAdmin
        .from("guild_members")
        .upsert({ guild_id: guild.id, user_id: userId }, { onConflict: "guild_id,user_id" });
      if (insertErr) throw insertErr;

      return new Response(JSON.stringify({ success: true, guild_id: guild.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ── POST /manage ──
    if (req.method === "POST" && pathname === "manage") {
      const parsed = manageGuildSchema.safeParse(body);
      if (!parsed.success) {
        return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { guild_id, rename, transfer_to, remove_member } = parsed.data;

      const { data: guild, error: guildErr } = await supabaseAdmin
        .from("guilds")
        .select("id, owner_id")
        .eq("id", guild_id)
        .single();
      if (guildErr) throw guildErr;
      if (guild.owner_id !== userId) {
        return new Response(JSON.stringify({ error: "Apenas o dono pode gerenciar a guild" }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (rename && (rename.name || rename.emoji)) {
        const update: { name?: string; emoji?: string } = {};
        if (rename.name) update.name = rename.name;
        if (rename.emoji) update.emoji = rename.emoji;
        const { error } = await supabaseAdmin.from("guilds").update(update).eq("id", guild_id);
        if (error) throw error;
      }

      if (transfer_to) {
        const { data: targetMember } = await supabaseAdmin
          .from("guild_members")
          .select("user_id")
          .eq("guild_id", guild_id)
          .eq("user_id", transfer_to)
          .maybeSingle();
        if (!targetMember) {
          return new Response(JSON.stringify({ error: "Usuário não é membro desta guild" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { error } = await supabaseAdmin
          .from("guilds")
          .update({ owner_id: transfer_to })
          .eq("id", guild_id);
        if (error) throw error;
      }

      if (remove_member) {
        if (remove_member === userId) {
          return new Response(JSON.stringify({ error: "Use /leave para sair da guild" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { error } = await supabaseAdmin
          .from("guild_members")
          .delete()
          .eq("guild_id", guild_id)
          .eq("user_id", remove_member);
        if (error) throw error;
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // ── POST /leave ──
    if (req.method === "POST" && pathname === "leave") {
      const parsed = leaveGuildSchema.safeParse(body);
      if (!parsed.success) {
        return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? "Invalid payload" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: guild, error: guildErr } = await supabaseAdmin
        .from("guilds")
        .select("id, owner_id")
        .eq("id", parsed.data.guild_id)
        .single();
      if (guildErr) throw guildErr;

      if (guild.owner_id === userId) {
        // Dono é o único membro: sair apaga a guild (cascade remove membership).
        // Dono com outros membros: precisa transferir antes (via /manage).
        const { count } = await supabaseAdmin
          .from("guild_members")
          .select("*", { count: "exact", head: true })
          .eq("guild_id", guild.id);
        if ((count ?? 0) > 1) {
          return new Response(JSON.stringify({ error: "Transfira a posse antes de sair, ou remova os outros membros" }), {
            status: 409,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const { error } = await supabaseAdmin.from("guilds").delete().eq("id", guild.id);
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, deleted: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });
      }

      const { error } = await supabaseAdmin
        .from("guild_members")
        .delete()
        .eq("guild_id", parsed.data.guild_id)
        .eq("user_id", userId);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ error: "Not Found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
