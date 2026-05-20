export const redirectToSignIn = () => {
  const rd = encodeURIComponent(window.location.href);
  window.location.href = `/oauth2/sign_in?rd=${rd}`;
};

export const redirectToSignOut = () => {
  window.location.href = '/oauth2/sign_out';
};
