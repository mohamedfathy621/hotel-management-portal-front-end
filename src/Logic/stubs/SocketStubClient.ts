import type { ISocketClient, SocketEvent, SocketEventMap } from "../interfaces/ISocketClient";
import { stubBus } from "./stubBus";
import { currentStubUser } from "./stubSession";

type Handler = (payload: unknown) => void;

/** Delivers stubBus events to the current stub user while "connected". */
export class SocketStubClient implements ISocketClient {
  private connected = false;
  private handlers = new Map<string, Set<Handler>>();

  constructor() {
    stubBus.subscribe((event, payload, audience) => {
      if (!this.connected) return;
      try {
        if (!audience(currentStubUser())) return;
      } catch {
        return;
      }
      this.handlers.get(event)?.forEach((handler) => handler(payload));
    });
  }

  connect(): void {
    this.connected = true;
  }

  disconnect(): void {
    this.connected = false;
  }

  on<E extends SocketEvent>(event: E, handler: (payload: SocketEventMap[E]) => void): () => void {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event)!.add(handler as Handler);
    return () => {
      this.handlers.get(event)?.delete(handler as Handler);
    };
  }

  onConnectError(_handler: (status: number | undefined) => void): () => void {
    return () => undefined;
  }
}
