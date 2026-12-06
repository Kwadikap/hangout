import { schema, type SchemaType } from '@colyseus/schema';

/** Synchronized world state. Empty in Phase 0; `players` arrives in Phase 2. */
export const WorldState = schema({}, 'WorldState');
export type WorldState = SchemaType<typeof WorldState>;
