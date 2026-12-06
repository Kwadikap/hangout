import { boot, type ColyseusTestServer } from '@colyseus/testing';
import { MAX_PLAYERS, ROOM_WORLD } from '@hangout/shared';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import appConfig from '../src/app.config.ts';

describe('WorldRoom', () => {
  type TestServer = ColyseusTestServer<typeof appConfig>;
  let colyseus: TestServer;

  beforeAll(async () => {
    // The boot(Server) overload returns ColyseusTestServer<any>; restore the room typings.
    colyseus = (await boot(appConfig)) as TestServer;
  });
  afterAll(async () => {
    await colyseus.shutdown();
  });
  beforeEach(async () => {
    await colyseus.cleanup();
  });

  it('lets a client join with valid options', async () => {
    const room = await colyseus.createRoom(ROOM_WORLD, {});
    const client = await colyseus.connectTo(room, { name: 'Alex' });
    expect(client.sessionId).toBe(room.clients[0]?.sessionId);
    expect(room.maxClients).toBe(MAX_PLAYERS);
  });

  it('gives two clients different session ids', async () => {
    const room = await colyseus.createRoom(ROOM_WORLD, {});
    const a = await colyseus.connectTo(room, { name: 'A' });
    const b = await colyseus.connectTo(room, { name: 'B' });
    expect(a.sessionId).not.toBe(b.sessionId);
    expect(room.clients.length).toBe(2);
  });

  it.each([
    ['no options', {}],
    ['empty name', { name: '' }],
    ['control characters', { name: 'bad\u0000name' }],
    ['over-length name', { name: 'x'.repeat(100) }],
    ['wrong type', { name: 123 }],
  ])('rejects joining with %s', async (_label, options) => {
    const room = await colyseus.createRoom(ROOM_WORLD, {});
    await expect(colyseus.connectTo(room, options)).rejects.toThrow();
    expect(room.clients.length).toBe(0);
  });

  it('removes the client when it leaves', async () => {
    const room = await colyseus.createRoom(ROOM_WORLD, {});
    const client = await colyseus.connectTo(room, { name: 'Leaver' });
    expect(room.clients.length).toBe(1);
    await client.leave();
    await expect.poll(() => room.clients.length).toBe(0);
  });
});
