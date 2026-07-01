import { z } from "npm:zod@4";

export const MAX_GUILD_MEMBERS = 20;
export const MAX_GUILD_NAME_LEN = 40;

export const createGuildSchema = z.object({
  name: z.string().trim().min(1).max(MAX_GUILD_NAME_LEN),
  emoji: z.string().trim().min(1).max(8).optional(),
});

export const joinGuildSchema = z.object({
  invite_code: z.string().trim().min(1).max(16),
});

export const manageGuildSchema = z.object({
  guild_id: z.string().uuid(),
  rename: z.object({
    name: z.string().trim().min(1).max(MAX_GUILD_NAME_LEN).optional(),
    emoji: z.string().trim().min(1).max(8).optional(),
  }).optional(),
  transfer_to: z.string().uuid().optional(),
  remove_member: z.string().uuid().optional(),
});

export const leaveGuildSchema = z.object({
  guild_id: z.string().uuid(),
});
