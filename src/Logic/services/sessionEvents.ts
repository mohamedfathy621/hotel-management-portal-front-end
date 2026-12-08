type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * Fired when the session can't be recovered (refresh failed, account expired, socket kicked).
 * The app subscribes once (App.tsx) and logs the user out.
 */
export const sessionEvents = {
  onExpired(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  emitExpired() {
    listeners.forEach((listener) => listener());
  },
};
