import { z } from 'zod';

export const NAME_MIN_LENGTH = 1;
export const NAME_MAX_LENGTH = 24;
export const AVATAR_RECIPE_MAX_LENGTH = 2048;

/** Control (Cc) and invisible format (Cf: zero-width, bidi overrides) characters. */
const FORBIDDEN_CHARS = /[\p{Cc}\p{Cf}]/u;

/** A player display name: trimmed, length-limited, no control or invisible format characters. */
export const PlayerName = z
  .string()
  .trim()
  .min(NAME_MIN_LENGTH, 'Name is required')
  .max(NAME_MAX_LENGTH, `Name must be at most ${NAME_MAX_LENGTH} characters`)
  .refine((s) => !FORBIDDEN_CHARS.test(s), 'Name contains invalid characters');

/**
 * Options a client sends when joining a room. Validated server-side in `onAuth`.
 * `avatar` is a placeholder for the avatar recipe (Phase 4 replaces it with a typed schema).
 */
export const JoinOptions = z.object({
  name: PlayerName,
  avatar: z.string().max(AVATAR_RECIPE_MAX_LENGTH).default(''),
});

/** What the client sends (avatar may be omitted). */
export type JoinOptionsInput = z.input<typeof JoinOptions>;
/** What the server works with after parsing. */
export type JoinOptions = z.output<typeof JoinOptions>;
