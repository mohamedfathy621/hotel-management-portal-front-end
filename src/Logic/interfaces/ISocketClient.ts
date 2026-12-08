import type { BuffetNotification, ChatMessage, Conversation, RoomServiceNotification } from "../../Models/Live";

/** Server → client events the app listens to (payloads from the back end's sockets/README). */
export interface SocketEventMap {
  "room_service:requested": RoomServiceNotification;
  "room_service:resolved": RoomServiceNotification;
  "chat:started": Conversation;
  "chat:message": ChatMessage;
  "buffet:open": BuffetNotification;
  /** Access token expired: refresh over REST, then reconnect. */
  "system:session_expired": unknown;
  /** Account deactivated / expired: log out. */
  "system:force_disconnect": unknown;
}

export type SocketEvent = keyof SocketEventMap;

/**
 * Live events only (Socket.IO). Every action (request, resolve, send, announce) still goes
 * through REST via ISendRequest; the socket just pushes the resulting notifications.
 */
export interface ISocketClient {
  /** Connects (or reconnects) with the stored access token. */
  connect(): void;
  disconnect(): void;
  on<E extends SocketEvent>(event: E, handler: (payload: SocketEventMap[E]) => void): () => void;
  /** Handshake refused; `status` is 401 / 403 when the server says so. */
  onConnectError(handler: (status: number | undefined) => void): () => void;
}
