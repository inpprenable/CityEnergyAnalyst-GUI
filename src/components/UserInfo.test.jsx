import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import UserInfo from 'components/UserInfo';
import LoginModal from 'features/auth/components/Login/LoginModal';
import { useSetShowLoginModal } from 'features/auth/stores/login-modal';

vi.mock('stores/useUserQuery', () => ({
  useUserInfo: () => ({
    id: 'keycloak-sub',
    primary_email: 'ada@example.org',
    display_name: 'ada',
    onboarded: true,
    pro_user: false,
  }),
}));

// Proxy mode: the Host platform owns sign-in and sign-out, CEA only shows who is signed in.
describe('UserInfo in proxy mode', () => {
  beforeEach(() => vi.stubEnv('VITE_AUTH_PROVIDER', 'proxy'));
  afterEach(() => vi.unstubAllEnvs());

  it('shows the signed-in User without any session action', () => {
    render(<UserInfo />);

    expect(screen.getByText('ada')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /log ?in/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /log ?out/i })).toBeNull();
  });

  it('never opens the StackAuth login prompt, even when a save is rejected as unauthorised', () => {
    render(<LoginModal />);
    const { result } = renderHook(() => useSetShowLoginModal());

    act(() => result.current(true));

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
