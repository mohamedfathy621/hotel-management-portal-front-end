/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** REST base URL, e.g. http://localhost:3000/api */
  readonly VITE_API_URL?: string;
  /** Socket.IO server origin, e.g. http://localhost:3000 */
  readonly VITE_SOCKET_URL?: string;
  /** "true" = every service resolves to its stub (no network) */
  readonly VITE_USE_STUBS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
