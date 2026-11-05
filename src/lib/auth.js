import { Modal } from 'antd';

// Ascend fork: VITE_AUTH_PROVIDER=proxy means an authenticating gateway (oauth2-proxy
// behind Traefik) owns the session. The UI then offers no sign-in or sign-out; the
// StackAuth UI stays in the code but is never shown, so upstream merges stay small.
// Read at call time so tests can switch mode with vi.stubEnv.
export const isProxyAuth = () => import.meta.env.VITE_AUTH_PROVIDER === 'proxy';

const LAST_SIGN_IN_KEY = 'cea-gateway-sign-in-at';
const SIGN_IN_RETRY_MS = 60_000;

let expiredNoticeShown = false;

// An unauthorised response means the gateway session expired. Going through the
// gateway sign-in renews it silently while the Host platform's Keycloak session is
// alive. If we are still unauthorised right after coming back, Keycloak needed an
// interactive login it cannot show inside the iframe: ask for a reload rather than loop.
export const renewGatewaySession = () => {
  const lastAttempt = Number(sessionStorage.getItem(LAST_SIGN_IN_KEY) || 0);
  if (Date.now() - lastAttempt < SIGN_IN_RETRY_MS) {
    if (!expiredNoticeShown) {
      expiredNoticeShown = true;
      Modal.warning({
        title: 'Session expired',
        content: 'Your session has expired. Please reload the page.',
        onOk: () => {
          expiredNoticeShown = false;
        },
      });
    }
    return;
  }

  sessionStorage.setItem(LAST_SIGN_IN_KEY, String(Date.now()));
  const rd = encodeURIComponent(window.location.href);
  window.location.assign(`/oauth2/sign_in?rd=${rd}`);
};
