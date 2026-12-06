/**
 * Client ↔ server message names. Every message added here must have a zod payload schema
 * in this package and a server room test. Empty in Phase 0; `move` and `chat` arrive in Phase 2.
 */
export const Messages = {} as const satisfies Record<string, string>;

export type MessageName = (typeof Messages)[keyof typeof Messages];
