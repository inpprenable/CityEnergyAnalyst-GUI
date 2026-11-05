import { create } from 'zustand';

import { isProxyAuth } from 'lib/auth';

const useLoginModalStore = create((set) => ({
  showLoginModal: false,
  // Proxy auth: sign-in belongs to the gateway (lib/auth.js), never this prompt.
  setShowLoginModal: (showLoginModal) =>
    set({ showLoginModal: showLoginModal && !isProxyAuth() }),
}));

export const useShowLoginModal = () =>
  useLoginModalStore((state) => state.showLoginModal);

export const useSetShowLoginModal = () =>
  useLoginModalStore((state) => state.setShowLoginModal);
