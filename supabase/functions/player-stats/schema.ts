import { z } from "npm:zod@4";

// Espelha CICLO_DIF / difficultyLabelFor em js/config.js
export const difficultySchema = z.enum([
  "facil",
  "medio",
  "dificil",
  "muito_dificil",
]);

const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format. Use YYYY-MM-DD");

// O jogo tem no máximo 4 tentativas (ver app.js: G.attempts, atts-row) e
// palavras de 4 a 7 letras (Fácil a Muito Difícil).
export const saveResultSchema = z.object({
  puzzle_num: z.number().int().positive(),
  puzzle_date: isoDateSchema,
  word: z.string().trim().min(4).max(7),
  difficulty: difficultySchema,
  word_length: z.number().int().min(4).max(7),
  attempts: z.number().int().min(1).max(4).nullable(),
  won: z.boolean(),
  used_key: z.boolean(),
  hard_mode: z.boolean(),
  is_archive: z.boolean(),
  elapsed_ms: z.number().int().nonnegative().nullable(),
  stats_payload: z.object({
    max_streak: z.number().int().nonnegative(),
    distribution: z.record(z.string(), z.number().int().nonnegative()),
    golden_total: z.number().int().nonnegative(),
    golden_consec: z.number().int().nonnegative(),
  }).nullable(),
}).refine((body) => body.word.length === body.word_length, {
  message: "word_length must match word.length",
}).refine((body) => !body.won || body.attempts !== null, {
  message: "attempts is required when won is true",
});

export const saveAchievementsSchema = z.object({
  achievements: z.array(z.string().trim().min(1)).max(200).optional(),
  counters: z.array(z.object({
    id: z.string().trim().min(1),
    value: z.number().int(),
  })).max(200).optional(),
});
