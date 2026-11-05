# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Backend Integration

The app connects to a CEA (City Energy Analyst) backend server:

- Default URL: `http://127.0.0.1:5050` (`VITE_CEA_URL` env var)
- Electron version manages CEA Python backend process lifecycle via micromamba; CEA process spawning in `electron/cea/process.mjs`
- **Important**: When registering Socket.io event listeners, use `waitForConnection()` from `src/lib/socket.js` to ensure the socket is connected before registering listeners
- **Backend Code Location**: If the `CityEnergyAnalyst` folder exists in the same directory as this repo, the backend code can be examined at `../CityEnergyAnalyst/cea/interfaces/dashboard`

### Proxy auth (Ascend fork)

- Build flag `VITE_AUTH_PROVIDER=proxy`: an authenticating gateway (oauth2-proxy) owns the session; the GUI has no sign-in/sign-out UI. Default (unset) keeps upstream StackAuth.
- Gate every proxy behaviour with `isProxyAuth()` from `src/lib/auth.js`; keep the StackAuth UI in place (dormant) so upstream merges stay small.
- 401s are handled once, by the response interceptor on every backend client (`lib/api/axios.js`) -> `renewGatewaySession()` (gateway sign-in, then a "session expired" prompt if it just failed). Don't add per-screen 401 redirects.
- `withCredentials` stays cookie-gated (false in proxy mode): fine because GUI, API (`/api`) and `/socket.io` share one origin, so the gateway cookie is sent anyway.
- Socket.IO connects via `getSocketUrl()`: a path in `VITE_CEA_URL` (e.g. `/api`) must not reach `io()`, which would read it as a namespace.

### Development Notes

- Navigation: Custom `navigationStore` (Zustand) provides navigation blocking for unsaved changes
