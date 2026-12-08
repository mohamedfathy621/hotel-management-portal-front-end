import { Navigate, Route, Routes } from "react-router";
import { useAppSelector } from "../hooks";
import { STAFF_ROLES } from "../Models/Auth";
import RequireAuth from "./require-auth";
import PortalLayout from "../containers/portal-layout";
import { guestLinks, homeForRole, linksForRole, staffLinks } from "./navigation";
import LoginPage from "../pages/auth/login-page";
import ActivatePage from "../pages/auth/activate-page";
import DashboardPage from "../pages/staff/dashboard-page";
import UsersPage from "../pages/staff/users-page";
import BranchesPage from "../pages/staff/branches-page";
import RoomsPage from "../pages/staff/rooms-page";
import ReservationsPage from "../pages/staff/reservations-page";
import ClientsPage from "../pages/staff/clients-page";
import ActivitiesPage from "../pages/staff/activities-page";
import ActivityBookingsPage from "../pages/staff/activity-bookings-page";
import RestaurantsPage from "../pages/staff/restaurants-page";
import RestaurantMenuPage from "../pages/staff/restaurant-menu-page";
import OrdersPage from "../pages/staff/orders-page";
import AttractionsPage from "../pages/staff/attractions-page";
import GuestAttractionsPage from "../pages/guest/guest-attractions-page";
import GuestRestaurantsPage from "../pages/guest/guest-restaurants-page";
import FormsPage from "../pages/staff/forms-page";
import FormSubmissionsPage from "../pages/staff/form-submissions-page";
import GuestFormsPage from "../pages/guest/guest-forms-page";
import RoomServicePage from "../pages/staff/room-service-page";
import AnnouncementsPage from "../pages/staff/announcements-page";
import GuestRoomServicePage from "../pages/guest/guest-room-service-page";
import ChatWorkspace from "../pages/shared/chat-workspace";
import GuestHomePage from "../pages/guest/guest-home-page";
import NotFoundPage from "../pages/not-found-page";

function StaffLayout() {
  const role = useAppSelector((state) => state.auth.user?.role) ?? "STAFF";
  return <PortalLayout links={linksForRole(staffLinks, role)} />;
}

function GuestLayout() {
  return <PortalLayout links={linksForRole(guestLinks, "CLIENT")} />;
}

function HomeRedirect() {
  const { user, status } = useAppSelector((state) => state.auth);
  if (status === "unknown") return null;
  return <Navigate to={user ? homeForRole(user.role) : "/login"} replace />;
}

/** Every route of the app. Features add their pages inside the staff / guest layouts. */
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/activate" element={<ActivatePage />} />

      <Route
        element={
          <RequireAuth roles={STAFF_ROLES}>
            <StaffLayout />
          </RequireAuth>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/room-service" element={<RoomServicePage />} />
        <Route path="/chats" element={<ChatWorkspace />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />
        <Route path="/branches" element={<BranchesPage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/bookings" element={<ActivityBookingsPage />} />
        <Route path="/restaurants" element={<RestaurantsPage />} />
        <Route path="/restaurants/:id" element={<RestaurantMenuPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/attractions" element={<AttractionsPage />} />
        <Route path="/forms" element={<FormsPage />} />
        <Route path="/forms/submissions" element={<FormSubmissionsPage />} />
        <Route
          path="/users"
          element={
            <RequireAuth roles={["ADMIN"]}>
              <UsersPage />
            </RequireAuth>
          }
        />
      </Route>

      <Route
        element={
          <RequireAuth roles={["CLIENT"]}>
            <GuestLayout />
          </RequireAuth>
        }
      >
        <Route path="/guest" element={<Navigate to="/guest/home" replace />} />
        <Route path="/guest/home" element={<GuestHomePage />} />
        <Route path="/guest/room-service" element={<GuestRoomServicePage />} />
        <Route path="/guest/chats" element={<ChatWorkspace />} />
        <Route path="/guest/restaurants" element={<GuestRestaurantsPage />} />
        <Route path="/guest/attractions" element={<GuestAttractionsPage />} />
        <Route path="/guest/forms" element={<GuestFormsPage />} />
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
export default AppRoutes;
