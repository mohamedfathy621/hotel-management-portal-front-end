import type { ISendRequest } from "../interfaces/ISendRequests";
import { USE_STUBS } from "../config";

/**
 * DI factory that returns the stub (no network) or the real service, depending on
 * VITE_USE_STUBS. Real services receive ISendRequest; stubs receive nothing.
 *
 *   .provideFactory("IBranchService", stubOrReal<IBranchService>(BranchStubService, BranchService))
 */
export function stubOrReal<T>(
  Stub: new () => T,
  Real: new (sendRequest: ISendRequest) => T,
) {
  const factory = (sendRequest: ISendRequest): T =>
    USE_STUBS ? new Stub() : new Real(sendRequest);
  factory.inject = ["ISendRequest"] as const;
  return factory;
}
