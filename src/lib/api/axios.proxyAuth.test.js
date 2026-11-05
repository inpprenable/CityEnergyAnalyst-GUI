import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient, publicClient } from './axios';

// Response interceptors are registered once at module load; reach into the
// manager as axios.test.js does for request interceptors.
const rejectApiResponse = (error, client = apiClient) =>
  client.interceptors.response.handlers[0].rejected(error);

const unauthorised = { response: { status: 401 } };

describe('backend error responses', () => {
  let assign;

  beforeEach(() => {
    assign = vi.fn();
    vi.stubGlobal('location', {
      href: 'https://cea.example.org/project',
      assign,
    });
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('renew the gateway session on 401 in proxy mode', async () => {
    vi.stubEnv('VITE_AUTH_PROVIDER', 'proxy');

    await expect(rejectApiResponse(unauthorised)).rejects.toBe(unauthorised);
    expect(assign).toHaveBeenCalledWith(
      expect.stringMatching(/^\/oauth2\/sign_in\?rd=/),
    );
  });

  it('leave a 401 to the StackAuth UI otherwise', async () => {
    vi.stubEnv('VITE_AUTH_PROVIDER', '');

    await expect(rejectApiResponse(unauthorised)).rejects.toBe(unauthorised);
    expect(assign).not.toHaveBeenCalled();
  });

  it('never trigger a sign-in for other errors', async () => {
    vi.stubEnv('VITE_AUTH_PROVIDER', 'proxy');
    const serverError = { response: { status: 500 } };

    await expect(rejectApiResponse(serverError)).rejects.toBe(serverError);
    expect(assign).not.toHaveBeenCalled();
  });

  it('renew the gateway session on 401 from public routes too', async () => {
    vi.stubEnv('VITE_AUTH_PROVIDER', 'proxy');

    await expect(rejectApiResponse(unauthorised, publicClient)).rejects.toBe(
      unauthorised,
    );
    expect(assign).toHaveBeenCalledTimes(1);
  });
});
