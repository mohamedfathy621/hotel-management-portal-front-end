import { createInjector } from "typed-inject";
import Axios from "./Logic/services/Axios";
import { stubOrReal } from "./Logic/services/serviceFactory";
import type { IAuthService } from "./Logic/interfaces/IAuthService";
import type { IUserService } from "./Logic/interfaces/IUserService";
import type { IClientAccessService } from "./Logic/interfaces/IClientAccessService";
import { AuthService } from "./Logic/services/AuthService";
import { UserService } from "./Logic/services/UserService";
import { ClientAccessService } from "./Logic/services/ClientAccessService";
import { AuthStubService } from "./Logic/stubs/AuthStubService";
import { UserStubService } from "./Logic/stubs/UserStubService";
import { ClientAccessStubService } from "./Logic/stubs/ClientAccessStubService";

/**
 * Dependency container. `ISendRequest` is always the real transport; every business
 * service is registered with `stubOrReal(Stub, Real)` (Logic/services/serviceFactory.ts)
 * so VITE_USE_STUBS switches the whole app to dummy data.
 */
function createAppInjector() {
  return createInjector()
    .provideClass("ISendRequest", Axios)
    .provideFactory("IAuthService", stubOrReal<IAuthService>(AuthStubService, AuthService))
    .provideFactory("IUserService", stubOrReal<IUserService>(UserStubService, UserService))
    .provideFactory(
      "IClientAccessService",
      stubOrReal<IClientAccessService>(ClientAccessStubService, ClientAccessService),
    );
}

const appinjector = createAppInjector();

export type AppInjector = typeof appinjector;

export default appinjector;
