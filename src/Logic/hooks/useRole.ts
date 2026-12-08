import { useAppSelector } from "../../hooks";
import { MANAGEMENT_ROLES, type Role } from "../../Models/Auth";

/** Role helpers for showing / hiding actions the API would refuse. */
export function useRole() {
  const role = useAppSelector((state) => state.auth.user?.role);
  return {
    role,
    is: (...roles: Role[]) => (role ? roles.includes(role) : false),
    /** ADMIN or MANAGER (create / delete on most portal resources). */
    canManage: role ? MANAGEMENT_ROLES.includes(role) : false,
    isAdmin: role === "ADMIN",
    isGuest: role === "CLIENT",
  };
}
