import { screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Proxy mode (VITE_AUTH_PROVIDER=proxy): the Identity gateway (oauth2-proxy) owns the
// session, so an expired session is renewed by sending the browser through it.
describe('renewGatewaySession', () => {
  let assign;
  let renewGatewaySession;

  beforeEach(async () => {
    // Fresh module per test: it remembers whether the expiry notice is open.
    vi.resetModules();
    ({ renewGatewaySession } = await import('lib/auth'));
    assign = vi.fn();
    vi.stubGlobal('location', {
      href: 'https://cea.example.org/project?x=1',
      assign,
    });
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('sends the browser through the gateway sign-in, back to the current page', () => {
    renewGatewaySession();

    expect(assign).toHaveBeenCalledWith(
      '/oauth2/sign_in?rd=' +
        encodeURIComponent('https://cea.example.org/project?x=1'),
    );
  });

  it('asks the user to reload instead of looping when sign-in just failed to restore the session', async () => {
    renewGatewaySession();
    renewGatewaySession(); // still unauthorised right after coming back

    expect(assign).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('dialog')).toHaveTextContent(
      'Please reload the page',
    );
  });

  it('tries the gateway again once the previous attempt is old', () => {
    vi.useFakeTimers();
    renewGatewaySession();
    vi.advanceTimersByTime(61_000);
    renewGatewaySession();

    expect(assign).toHaveBeenCalledTimes(2);
  });
});
