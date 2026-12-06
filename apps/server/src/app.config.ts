import { defineRoom, defineServer } from '@colyseus/core';
import { ROOM_WORLD } from '@hangout/shared';
import { WorldRoom } from './rooms/WorldRoom.ts';

const server = defineServer({
  rooms: {
    [ROOM_WORLD]: defineRoom(WorldRoom),
  },
});

export default server;
