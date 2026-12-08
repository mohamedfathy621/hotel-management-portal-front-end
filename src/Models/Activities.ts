import type { ListQuery } from "./Api";

export interface Activity {
  id: string;
  name: string;
  description: string;
  /** Decimal string per person, e.g. "150.00". */
  price: string;
  createdAt: string;
  updatedAt: string;
  _count?: { reservations: number };
}

export interface ActivityInput {
  name: string;
  description: string;
  price: string;
}

export interface ActivityQuery extends ListQuery {
  search?: string;
}

export interface ActivityReservation {
  id: string;
  date: string;
  clientId: string;
  activityId: string;
  totalPersons: number;
  /** Total before discount. */
  price: number;
  discount: number | null;
  createdAt: string;
  updatedAt: string;
  client?: { id: string; name: string; email: string; phone: string };
  activity?: { id: string; name: string; price: string };
}

export interface ActivityReservationInput {
  activityId: string;
  clientId: string;
  date: string;
  totalPersons: number;
  price?: number;
  discount?: number | null;
}

export interface ActivityReservationQuery extends ListQuery {
  activityId?: string;
  clientId?: string;
  from?: string;
  to?: string;
}
