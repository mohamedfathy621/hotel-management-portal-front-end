import { createInjector } from "typed-inject";
import Axios from "./Logic/services/Axios";

/**
 * Dependency container. `ISendRequest` is always the real transport; every business
 * service is registered with `stubOrReal(...)` (see Logic/services/serviceFactory.ts)
 * so VITE_USE_STUBS switches the whole app to dummy data.
 */
function createAppInjector() {
  return createInjector().provideClass("ISendRequest", Axios);
}

const appinjector = createAppInjector();

export type AppInjector = typeof appinjector;

export default appinjector;
