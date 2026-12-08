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
        <Route path="/branches" element={<BranchesPage />} />
        <Route path="/rooms" element={<RoomsPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/bookings" element={<ActivityBookingsPage />} />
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
        <Route path="/guest" element={<GuestHomePage />} />
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
export default AppRoutes;
