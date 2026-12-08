import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAppSelector } from "../hooks";
import type { Role } from "../Models/Auth";
import FullPageSpinner from "../common-components/Full-page-spinner";
import { homeForRole } from "./navigation";

interface RequireAuthProps {
  /** Allowed roles; omitted = any logged-in user. */
  roles?: Role[];
  children: ReactNode;
}

/** Route guard: waits for session restore, sends anonymous users to /login, wrong roles home. */
function RequireAuth({ roles, children }: RequireAuthProps) {
  const { user, status } = useAppSelector((state) => state.auth);
  const location = useLocation();

  if (status === "unknown") {
    return (
      <div className="h-screen w-full">
        <FullPageSpinner />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeForRole(user.role)} replace />;
  }
  return <>{children}</>;
}
export default RequireAuth;
