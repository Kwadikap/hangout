import { listen } from '@colyseus/tools';
import app from './app.config.ts';

// Listens on the PORT environment variable, or 2567 (DEFAULT_SERVER_PORT).
await listen(app);
