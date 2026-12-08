export type StaffRole = "ADMIN" | "MANAGER" | "STAFF";
export type Role = StaffRole | "CLIENT";

export const STAFF_ROLES: StaffRole[] = ["ADMIN", "MANAGER", "STAFF"];
export const MANAGEMENT_ROLES: Role[] = ["ADMIN", "MANAGER"];

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  clientId: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthSession extends AuthTokens {
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterUserRequest {
  name: string;
  email: string;
  password: string;
  role?: StaffRole;
}

export interface ClientInvitation {
  inviteId: string;
  reservationId: string;
  clientId: string;
  email: string;
  expiresAt: string;
}

export interface ActivateClientRequest {
  inviteId: string;
  otp: string;
  password: string;
}
