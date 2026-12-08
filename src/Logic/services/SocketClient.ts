import { io, type Socket } from "socket.io-client";
import type { ISocketClient, SocketEvent, SocketEventMap } from "../interfaces/ISocketClient";
import { SOCKET_URL } from "../config";
import { tokenStorage } from "./tokenStorage";

type Handler = (payload: unknown) => void;

/** Real ISocketClient over socket.io-client. Listeners survive reconnects. */
export class SocketClient implements ISocketClient {
  private socket: Socket | null = null;
  private handlers = new Map<string, Set<Handler>>();
  private errorHandlers = new Set<(status: number | undefined) => void>();

  connect(): void {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        path: "/socket.io",
        autoConnect: false,
        // A function, so every (re)connection sends the latest access token.
        auth: (cb) => cb({ token: tokenStorage.getAccessToken() ?? "" }),
      });
      this.handlers.forEach((set, event) => set.forEach((handler) => this.socket!.on(event, handler)));
      this.socket.on("connect_error", (error: Error & { data?: { statusCode?: number } }) => {
        this.errorHandlers.forEach((handler) => handler(error.data?.statusCode));
      });
    }
    if (this.socket.connected) this.socket.disconnect();
    this.socket.connect();
  }

  disconnect(): void {
    this.socket?.disconnect();
  }

  on<E extends SocketEvent>(event: E, handler: (payload: SocketEventMap[E]) => void): () => void {
    const h = handler as Handler;
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(h);
    this.socket?.on(event as string, h);
    return () => {
      this.handlers.get(event)?.delete(h);
      this.socket?.off(event as string, h);
    };
  }

  onConnectError(handler: (status: number | undefined) => void): () => void {
    this.errorHandlers.add(handler);
    return () => {
      this.errorHandlers.delete(handler);
    };
  }
}
