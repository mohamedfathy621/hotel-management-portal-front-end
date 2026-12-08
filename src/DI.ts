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
import type { IBranchService } from "./Logic/interfaces/IBranchService";
import type { IRoomService } from "./Logic/interfaces/IRoomService";
import { BranchService } from "./Logic/services/BranchService";
import { RoomService } from "./Logic/services/RoomService";
import { BranchStubService } from "./Logic/stubs/BranchStubService";
import { RoomStubService } from "./Logic/stubs/RoomStubService";
import type { IReservationService } from "./Logic/interfaces/IReservationService";
import type { IClientService } from "./Logic/interfaces/IClientService";
import { ReservationService } from "./Logic/services/ReservationService";
import { ClientService } from "./Logic/services/ClientService";
import { ReservationStubService } from "./Logic/stubs/ReservationStubService";
import { ClientStubService } from "./Logic/stubs/ClientStubService";
import type { IActivityService } from "./Logic/interfaces/IActivityService";
import type { IActivityReservationService } from "./Logic/interfaces/IActivityReservationService";
import { ActivityService } from "./Logic/services/ActivityService";
import { ActivityReservationService } from "./Logic/services/ActivityReservationService";
import { ActivityStubService } from "./Logic/stubs/ActivityStubService";
import { ActivityReservationStubService } from "./Logic/stubs/ActivityReservationStubService";
import type { IAttractionService } from "./Logic/interfaces/IAttractionService";
import { AttractionService } from "./Logic/services/AttractionService";
import { AttractionStubService } from "./Logic/stubs/AttractionStubService";
import type { IRestaurantService } from "./Logic/interfaces/IRestaurantService";
import { RestaurantService } from "./Logic/services/RestaurantService";
import { RestaurantStubService } from "./Logic/stubs/RestaurantStubService";
import type { IMenuItemService } from "./Logic/interfaces/IMenuItemService";
import { MenuItemService } from "./Logic/services/MenuItemService";
import { MenuItemStubService } from "./Logic/stubs/MenuItemStubService";
import type { IOrderService } from "./Logic/interfaces/IOrderService";
import { OrderService } from "./Logic/services/OrderService";
import { OrderStubService } from "./Logic/stubs/OrderStubService";
import type { IFormService } from "./Logic/interfaces/IFormService";
import type { IClientFormService } from "./Logic/interfaces/IClientFormService";
import { FormService } from "./Logic/services/FormService";
import { ClientFormService } from "./Logic/services/ClientFormService";
import { FormStubService } from "./Logic/stubs/FormStubService";
import { ClientFormStubService } from "./Logic/stubs/ClientFormStubService";
import type { IRoomServiceService } from "./Logic/interfaces/IRoomServiceService";
import type { IChatService } from "./Logic/interfaces/IChatService";
import type { IAnnouncementService } from "./Logic/interfaces/IAnnouncementService";
import type { ISocketClient } from "./Logic/interfaces/ISocketClient";
import { RoomServiceService } from "./Logic/services/RoomServiceService";
import { ChatService } from "./Logic/services/ChatService";
import { AnnouncementService } from "./Logic/services/AnnouncementService";
import { SocketClient } from "./Logic/services/SocketClient";
import { RoomServiceStubService } from "./Logic/stubs/RoomServiceStubService";
import { ChatStubService } from "./Logic/stubs/ChatStubService";
import { AnnouncementStubService } from "./Logic/stubs/AnnouncementStubService";
import { SocketStubClient } from "./Logic/stubs/SocketStubClient";
import { USE_STUBS } from "./Logic/config";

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
    )
    .provideFactory("IBranchService", stubOrReal<IBranchService>(BranchStubService, BranchService))
    .provideFactory("IRoomService", stubOrReal<IRoomService>(RoomStubService, RoomService))
    .provideFactory(
      "IReservationService",
      stubOrReal<IReservationService>(ReservationStubService, ReservationService),
    )
    .provideFactory("IClientService", stubOrReal<IClientService>(ClientStubService, ClientService))
    .provideFactory("IActivityService", stubOrReal<IActivityService>(ActivityStubService, ActivityService))
    .provideFactory(
      "IActivityReservationService",
      stubOrReal<IActivityReservationService>(ActivityReservationStubService, ActivityReservationService),
    )
    .provideFactory("IAttractionService", stubOrReal<IAttractionService>(AttractionStubService, AttractionService))
    .provideFactory("IRestaurantService", stubOrReal<IRestaurantService>(RestaurantStubService, RestaurantService))
    .provideFactory("IMenuItemService", stubOrReal<IMenuItemService>(MenuItemStubService, MenuItemService))
    .provideFactory("IOrderService", stubOrReal<IOrderService>(OrderStubService, OrderService))
    .provideFactory("IFormService", stubOrReal<IFormService>(FormStubService, FormService))
    .provideFactory("IClientFormService", stubOrReal<IClientFormService>(ClientFormStubService, ClientFormService))
    .provideFactory("IRoomServiceService", stubOrReal<IRoomServiceService>(RoomServiceStubService, RoomServiceService))
    .provideFactory("IChatService", stubOrReal<IChatService>(ChatStubService, ChatService))
    .provideFactory("IAnnouncementService", stubOrReal<IAnnouncementService>(AnnouncementStubService, AnnouncementService))
    // Live events (not HTTP): real socket.io client, or the stub event bus.
    .provideFactory("ISocketClient", (): ISocketClient => (USE_STUBS ? new SocketStubClient() : new SocketClient()));
}

const appinjector = createAppInjector();

export type AppInjector = typeof appinjector;

export default appinjector;
