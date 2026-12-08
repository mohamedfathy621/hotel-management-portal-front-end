import type { SocketEvent, SocketEventMap } from "../interfaces/ISocketClient";
import type { StubUser } from "./stubDb";

type Audience = (user: StubUser) => boolean;
type Listener = (event: SocketEvent, payload: unknown, audience: Audience) => void;

const listeners = new Set<Listener>();

/**
 * In-memory stand-in for the server's socket emitter: stub services publish here and the
 * SocketStubClient delivers the event when the current stub user is in the audience.
 */
export const stubBus = {
  emit<E extends SocketEvent>(event: E, payload: SocketEventMap[E], audience: Audience) {
    // Async like a real push, after the REST response.
    setTimeout(() => listeners.forEach((listener) => listener(event, structuredClone(payload), audience)), 50);
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export const toStaff: Audience = (user) => user.role !== "CLIENT";
export const toClient = (clientId: string): Audience => (user) => user.clientId === clientId;
