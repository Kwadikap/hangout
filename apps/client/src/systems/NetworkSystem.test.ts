import { describe, expect, it } from 'vitest';
import { resolveServerUrl } from './NetworkSystem.ts';

describe('resolveServerUrl', () => {
  it('prefers the VITE_SERVER_URL value', () => {
    const url = resolveServerUrl(
      'wss://game.example.com',
      { protocol: 'http:', hostname: 'x' },
      2567,
    );
    expect(url).toBe('wss://game.example.com');
  });

  it('falls back to the page host on the default port', () => {
    expect(resolveServerUrl(undefined, { protocol: 'http:', hostname: 'localhost' }, 2567)).toBe(
      'http://localhost:2567',
    );
  });

  it('keeps https when the page is served over https', () => {
    expect(resolveServerUrl('', { protocol: 'https:', hostname: '192.168.1.5' }, 2567)).toBe(
      'https://192.168.1.5:2567',
    );
  });
});
