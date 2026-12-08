import { useEffect, useRef } from "react";
import appinjector from "../../DI";
import type { SocketEvent, SocketEventMap } from "../interfaces/ISocketClient";

const socketClient = appinjector.resolve("ISocketClient");

/** Subscribes to a live event while the component is mounted (latest handler is always used). */
export function useSocketEvent<E extends SocketEvent>(event: E, handler: (payload: SocketEventMap[E]) => void) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });
  useEffect(() => socketClient.on(event, (payload) => handlerRef.current(payload)), [event]);
}
