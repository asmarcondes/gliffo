// ═══════════════════════════════════════════════
// GLYPH GUILDS — grupos assíncronos de amigos
// Exige conta vinculada (não-anônima). Toda a lógica de pontuação e
// standings roda no servidor (Edge Function guilds/); este arquivo só
// orquestra UI e chamadas de API.
// ═══════════════════════════════════════════════

const CATEGORY_META = {
  golden: { label: "Golden Glyph", emoji: "✨", points: 4 },
  sharp: { label: "Sharp", emoji: "⚡", points: 3 },
  solved: { label: "Solved", emoji: "🧩", points: 2 },
  clutch: { label: "Clutch", emoji: "💪", points: 1 },
  fail: { label: "Fail", emoji: "✗", points: 0 },
};

function guildsApi(endpoint, method = "GET", body = null) {
  return apiEdgeFunction(endpoint, method, body, "guilds");
}

function isAccountLinked() {
  const user = getAuthUser();
  return !!(user && !user.is_anonymous);
}

// Mostra "🏆 Guild standings" no modal de vitória se o jogador tiver ao
// menos uma guild. Chamado por winMod() — não bloqueia a abertura do modal
// (fire-and-forget, o botão aparece assim que a resposta chega).
async function refreshWinGuildStandingsButton() {
  const btn = document.getElementById("win-guild-standings-btn");
  if (!btn) return;
  btn.classList.add("hidden");
  if (CHALLENGE_MODO || ARQUIVO_MODO || PRATICA_MODO || !isAccountLinked()) return;

  const { data, error } = await guildsApi("list", "GET");
  if (error || !data?.guilds?.length) return;
  btn.dataset.guildId = data.guilds[0].id;
  btn.classList.remove("hidden");
}

// ── Gate de conta vinculada ──
function openGuilds() {
  if (!isAccountLinked()) {
    openM("guilds-gate-modal");
    return;
  }
  openGuildsList();
}

async function linkAccountForGuilds(btn) {
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Conectando...";
  }
  const { data, error } = await getSupabaseClient().auth.linkIdentity({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
  if (error) {
    console.warn("[guilds] erro ao vincular conta:", error);
    if (btn) {
      btn.textContent = "Erro. Tente de novo";
      btn.disabled = false;
    }
  }
  // Sucesso redireciona para o provider OAuth — nada mais a fazer aqui.
}

// ── Lista de guilds ──
async function openGuildsList() {
  openM("guilds-modal");
  const body = document.getElementById("guilds-list-body");
  if (body) body.innerHTML = `<div class="guilds-loading">Carregando suas guilds...</div>`;

  const { data, error } = await guildsApi("list", "GET");
  if (error || !data) {
    if (body) body.innerHTML = `<div class="guilds-empty">Não foi possível carregar suas guilds. Tente de novo.</div>`;
    return;
  }
  renderGuildsList(data.guilds || []);
}

function renderGuildsList(guilds) {
  const body = document.getElementById("guilds-list-body");
  if (!body) return;
  if (!guilds.length) {
    body.innerHTML = `<div class="guilds-empty">Você ainda não está em nenhuma Guild. Crie uma ou entre com um código de convite abaixo.</div>`;
    return;
  }
  body.innerHTML = guilds
    .map(
      (g) => `
    <button class="guild-row" onclick="openGuildDetail('${g.id}')">
      <span class="guild-row-emoji">${_htmlEsc(g.emoji)}</span>
      <span class="guild-row-info">
        <span class="guild-row-name">${_htmlEsc(g.name)}</span>
        <span class="guild-row-sub">${g.member_count} membro${g.member_count === 1 ? "" : "s"}${g.is_owner ? " · você é dono" : ""}</span>
      </span>
    </button>`,
    )
    .join("");
}

async function createGuild() {
  const input = document.getElementById("guild-create-name");
  const err = document.getElementById("guild-create-err");
  if (!input) return;
  const name = input.value.trim();
  if (err) err.textContent = "";
  if (!name) {
    if (err) err.textContent = "Dê um nome para a Guild.";
    return;
  }
  const { data, error } = await guildsApi("create", "POST", { name });
  if (error || !data?.guild) {
    if (err) err.textContent = "Não foi possível criar a Guild. Tente de novo.";
    return;
  }
  input.value = "";
  queueAch("guild_founder");
  await openGuildDetail(data.guild.id);
}

async function joinGuildByCode() {
  const input = document.getElementById("guild-join-code");
  const err = document.getElementById("guild-join-err");
  if (!input) return;
  const code = input.value.trim();
  if (err) err.textContent = "";
  if (!code) {
    if (err) err.textContent = "Digite um código de convite.";
    return;
  }
  const { data, error } = await guildsApi("join", "POST", { invite_code: code });
  if (error || !data?.guild_id) {
    if (err) err.textContent = error?.message || "Código inválido ou Guild cheia.";
    return;
  }
  input.value = "";
  queueAch("join_me");
  await openGuildDetail(data.guild_id);
}

// Lê ?guild=CODE na carga da página — abre o fluxo de entrada assim que o
// jogo (e a auth) estiverem prontos.
function tryJoinGuildFromUrl() {
  const code = new URLSearchParams(location.search).get("guild");
  if (!code) return;
  history.replaceState(null, "", location.pathname);
  if (!isAccountLinked()) {
    openM("guilds-gate-modal");
    return;
  }
  openM("guilds-modal");
  const input = document.getElementById("guild-join-code");
  if (input) input.value = code;
  joinGuildByCode();
}

// ── Detalhe da guild (standings + today's results + manage) ──
let _currentGuildId = null;

async function openGuildDetail(guildId) {
  _currentGuildId = guildId;
  closeM("guilds-modal");
  openM("guild-detail-modal");
  const body = document.getElementById("guild-detail-body");
  if (body) body.innerHTML = `<div class="guilds-loading">Carregando...</div>`;

  const { data, error } = await guildsApi(guildId, "GET");
  if (error || !data) {
    if (body) body.innerHTML = `<div class="guilds-empty">Não foi possível carregar esta Guild.</div>`;
    return;
  }
  renderGuildDetail(data);
}

function _memberLabel(email, userId) {
  return email ? _htmlEsc(email) : `Jogador ${userId.slice(0, 6)}`;
}

function renderGuildDetail(detail) {
  const { guild, week, standings, today_results, not_played_yet } = detail;
  const title = document.getElementById("guild-detail-title");
  if (title) title.textContent = `${guild.emoji} ${guild.name}`;

  const body = document.getElementById("guild-detail-body");
  if (!body) return;

  const weekLabel = `${_fmtWeekDate(week.start)} – ${_fmtWeekDate(week.end)}`;
  const myUserId = getAuthUser()?.id;

  const standingsHtml = standings
    .map(
      (s) => `
    <div class="guild-standing-row ${s.user_id === myUserId ? "is-me" : ""}">
      <span class="guild-standing-rank">${s.rank}</span>
      <span class="guild-standing-name">${_memberLabel(s.email, s.user_id)}</span>
      <span class="guild-standing-pts">${s.points} pt${s.points === 1 ? "" : "s"}</span>
    </div>`,
    )
    .join("");

  const resultsHtml = today_results
    .map((r) => {
      const meta = CATEGORY_META[r.category] || CATEGORY_META.fail;
      return `
    <div class="guild-result-row">
      <span class="guild-result-emoji">${meta.emoji}</span>
      <span class="guild-result-cat">${meta.label}</span>
      <span class="guild-result-name">${_memberLabel(r.email, r.user_id)}</span>
    </div>`;
    })
    .join("");

  const notPlayedHtml = not_played_yet.length
    ? `<div class="guild-not-played">
        <div class="guild-section-label">Ainda não jogaram hoje</div>
        ${not_played_yet.map((m) => `<span class="guild-pill">${_memberLabel(m.email, m.user_id)}</span>`).join("")}
      </div>`
    : "";

  const manageHtml = guild.is_owner
    ? `<button class="cfg-row" type="button" onclick="openGuildManage()">
        <div class="cfg-row-left">
          <span class="cfg-row-icon">⚙️</span>
          <div class="cfg-row-label">Gerenciar Guild</div>
        </div>
      </button>`
    : "";

  body.innerHTML = `
    <div class="guild-invite-box">
      <div class="guild-section-label">Código de Convite</div>
      <div class="guild-invite-code-row">
        <span class="guild-invite-code">${_htmlEsc(guild.invite_code)}</span>
        <button class="dbtn" style="width:auto;padding:8px 14px;" onclick="copyGuildInviteLink('${guild.invite_code}', this)">Copiar Link</button>
      </div>
    </div>

    <div class="guild-section-label">Torneio Semanal · ${weekLabel}</div>
    <div class="guild-scoring-legend">
      ${Object.values(CATEGORY_META).map((m) => `<span class="guild-pill">${m.emoji} ${m.points >= 0 ? "+" : ""}${m.points}</span>`).join("")}
      <span class="guild-pill">🔑 -2</span>
    </div>
    <div class="guild-standings">${standingsHtml || '<div class="guilds-empty">Ninguém pontuou ainda essa semana.</div>'}</div>

    <div class="guild-section-label">Resultados de Hoje</div>
    <div class="guild-results">${resultsHtml || '<div class="guilds-empty">Ninguém jogou hoje ainda.</div>'}</div>
    ${notPlayedHtml}

    ${manageHtml}
    <button class="cfg-row" type="button" onclick="leaveGuild()">
      <div class="cfg-row-left">
        <span class="cfg-row-icon">🚪</span>
        <div class="cfg-row-label">Sair da Guild</div>
      </div>
    </button>
  `;
}

function _fmtWeekDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "short",
  });
}

async function copyGuildInviteLink(code, btn) {
  const url = new URL(location.origin + location.pathname);
  url.searchParams.set("guild", code);
  try {
    await navigator.clipboard.writeText(url.toString());
  } catch {
    const tmp = document.createElement("textarea");
    tmp.value = url.toString();
    tmp.style.position = "fixed";
    tmp.style.opacity = "0";
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand("copy");
    } catch {}
    document.body.removeChild(tmp);
  }
  if (btn) {
    const original = btn.textContent;
    btn.textContent = "✓ Copiado!";
    setTimeout(() => (btn.textContent = original), 2000);
  }
}

async function leaveGuild() {
  if (!_currentGuildId) return;
  if (!confirm("Tem certeza que quer sair desta Guild?")) return;
  const { error } = await guildsApi("leave", "POST", { guild_id: _currentGuildId });
  if (error) {
    alert(error.message || "Não foi possível sair da Guild.");
    return;
  }
  closeM("guild-detail-modal");
  _currentGuildId = null;
  openGuildsList();
}

// ── Gerenciar guild (dono) ──
async function openGuildManage() {
  if (!_currentGuildId) return;
  const { data, error } = await guildsApi(_currentGuildId, "GET");
  if (error || !data) return;
  renderGuildManage(data);
  openM("guild-manage-modal");
}

function renderGuildManage(detail) {
  const { guild, members } = detail;
  const body = document.getElementById("guild-manage-body");
  if (!body) return;

  const otherMembers = members.filter((m) => m.user_id !== guild.owner_id);

  body.innerHTML = `
    <div class="guild-section-label">Nome & Emoji</div>
    <div class="guild-rename-row">
      <input type="text" id="guild-rename-emoji" class="challenge-word-input" style="width:64px;text-transform:none;letter-spacing:0;" maxlength="8" value="${_htmlEsc(guild.emoji)}" />
      <input type="text" id="guild-rename-name" class="challenge-word-input" style="text-transform:none;letter-spacing:0;flex:1;" maxlength="40" value="${_htmlEsc(guild.name)}" />
    </div>
    <button class="dbtn" onclick="saveGuildRename()">Salvar</button>

    <div class="guild-section-label" style="margin-top:18px;">Transferir Posse</div>
    <select id="guild-transfer-select" class="challenge-word-input" style="text-transform:none;letter-spacing:0;">
      <option value="">Nenhum outro membro</option>
      ${otherMembers.map((m) => `<option value="${m.user_id}">${_memberLabel(m.email, m.user_id)}</option>`).join("")}
    </select>
    <button class="dbtn" ${otherMembers.length ? "" : "disabled"} onclick="transferGuildOwnership()">Transferir</button>

    <div class="guild-section-label" style="margin-top:18px;">Remover Membro</div>
    <select id="guild-remove-select" class="challenge-word-input" style="text-transform:none;letter-spacing:0;">
      <option value="">Nenhum outro membro</option>
      ${otherMembers.map((m) => `<option value="${m.user_id}">${_memberLabel(m.email, m.user_id)}</option>`).join("")}
    </select>
    <button class="dbtn" ${otherMembers.length ? "" : "disabled"} onclick="removeGuildMember()">Remover</button>
  `;
}

async function saveGuildRename() {
  if (!_currentGuildId) return;
  const name = document.getElementById("guild-rename-name")?.value.trim();
  const emoji = document.getElementById("guild-rename-emoji")?.value.trim();
  const { error } = await guildsApi("manage", "POST", {
    guild_id: _currentGuildId,
    rename: { name: name || undefined, emoji: emoji || undefined },
  });
  if (error) {
    alert(error.message || "Não foi possível salvar.");
    return;
  }
  closeM("guild-manage-modal");
  openGuildDetail(_currentGuildId);
}

async function transferGuildOwnership() {
  if (!_currentGuildId) return;
  const target = document.getElementById("guild-transfer-select")?.value;
  if (!target) return;
  if (!confirm("Transferir a posse desta Guild? Você não poderá desfazer.")) return;
  const { error } = await guildsApi("manage", "POST", { guild_id: _currentGuildId, transfer_to: target });
  if (error) {
    alert(error.message || "Não foi possível transferir.");
    return;
  }
  closeM("guild-manage-modal");
  openGuildDetail(_currentGuildId);
}

async function removeGuildMember() {
  if (!_currentGuildId) return;
  const target = document.getElementById("guild-remove-select")?.value;
  if (!target) return;
  if (!confirm("Remover este membro da Guild?")) return;
  const { error } = await guildsApi("manage", "POST", { guild_id: _currentGuildId, remove_member: target });
  if (error) {
    alert(error.message || "Não foi possível remover.");
    return;
  }
  openGuildManage();
}
