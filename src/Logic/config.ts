const env = import.meta.env;

/** REST API base URL (all service URLs are relative to it). */
export const API_URL = env.VITE_API_URL ?? "http://localhost:3000/api";

/** Socket.IO server origin. */
export const SOCKET_URL = env.VITE_SOCKET_URL ?? "http://localhost:3000";

/** When true, DI resolves every business service to its stub implementation. */
export const USE_STUBS = env.VITE_USE_STUBS === "true";
