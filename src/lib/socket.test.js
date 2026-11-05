import { describe, expect, it } from 'vitest';

import { getSocketUrl } from 'lib/socket';

// socket.io-client reads the path of the URL it is given as a *namespace*. The
// backend only serves the default namespace, at <origin>/socket.io, so any API path
// prefix in VITE_CEA_URL (e.g. '/api', stripped by the gateway) must be dropped.
describe('getSocketUrl', () => {
  it('connects to the current origin when the API sits under a path prefix', () => {
    expect(getSocketUrl('/api')).toBeUndefined();
  });

  it('connects to the current origin when the API shares it', () => {
    expect(getSocketUrl('')).toBeUndefined(); // io('') would target 'https://:443'
  });

  it('keeps a separate API origin, e.g. the Electron local server', () => {
    expect(getSocketUrl('http://localhost:5050')).toBe('http://localhost:5050');
  });

  it('drops the path prefix of a separate API origin', () => {
    expect(getSocketUrl('https://cea.example.org/api')).toBe(
      'https://cea.example.org',
    );
  });
});
