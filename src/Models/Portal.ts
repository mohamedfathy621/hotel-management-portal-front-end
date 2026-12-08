import type { ListQuery } from "./Api";

export type RoomType = "studio" | "double" | "king" | "penthouse";
export const ROOM_TYPES: RoomType[] = ["studio", "double", "king", "penthouse"];

export interface BranchRef {
  id: string;
  name: string;
  location?: string;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  createdAt: string;
  updatedAt: string;
  _count?: { rooms: number; reservations: number; restaurants: number };
  rooms?: Room[];
}

export interface BranchInput {
  name: string;
  location: string;
}

export interface BranchQuery extends ListQuery {
  search?: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  branchId: string;
  type: RoomType;
  price: number;
  reservationId: string | null;
  createdAt: string;
  updatedAt: string;
  branch?: BranchRef;
  reservation?: Reservation | null;
}

export interface RoomInput {
  roomNumber: string;
  branchId: string;
  type: RoomType;
  price: number;
  reservationId?: string | null;
}

export interface RoomQuery extends ListQuery {
  branchId?: string;
  type?: RoomType;
  available?: boolean;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  _count?: { reservations: number };
  reservations?: Reservation[];
}

export interface ClientInput {
  name: string;
  phone: string;
  email: string;
}

export interface ClientQuery extends ListQuery {
  search?: string;
}

export interface Reservation {
  id: string;
  dateFrom: string;
  dateTo: string;
  discount: number | null;
  clientId: string;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  client?: { id: string; name: string; email: string; phone: string };
  branch?: BranchRef;
  room?: { id: string; roomNumber: string; type: RoomType; price?: number } | null;
}

export interface ReservationCreateInput {
  dateFrom: string;
  dateTo: string;
  discount?: number;
  branchId?: string;
  clientId?: string;
  client?: ClientInput;
  roomId?: string;
  roomNumber?: string;
}

export interface ReservationUpdateInput {
  dateFrom?: string;
  dateTo?: string;
  discount?: number | null;
  branchId?: string;
  clientId?: string;
  roomId?: string | null;
  roomNumber?: string;
}

export interface ReservationQuery extends ListQuery {
  branchId?: string;
  clientId?: string;
}

export interface ReservationDeleteResult {
  clientDeleted?: boolean;
  [key: string]: unknown;
}
