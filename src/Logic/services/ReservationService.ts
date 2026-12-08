import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IReservationService } from "../interfaces/IReservationService";
import type { Paginated } from "../../Models/Api";
import type {
  Reservation,
  ReservationCreateInput,
  ReservationDeleteResult,
  ReservationQuery,
  ReservationUpdateInput,
} from "../../Models/Portal";
import { createApi, type Api } from "./apiHelpers";

export class ReservationService implements IReservationService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  list(query?: ReservationQuery): Promise<Paginated<Reservation>> {
    return this.api.list<Reservation>("/reservations", query);
  }

  getById(id: string): Promise<Reservation> {
    return this.api.get<Reservation>(`/reservations/${id}`);
  }

  create(input: ReservationCreateInput): Promise<Reservation> {
    return this.api.post<Reservation>("/reservations", input);
  }

  update(id: string, input: ReservationUpdateInput): Promise<Reservation> {
    return this.api.patch<Reservation>(`/reservations/${id}`, input);
  }

  async remove(id: string): Promise<ReservationDeleteResult> {
    return (await this.api.delete<ReservationDeleteResult>(`/reservations/${id}`)) ?? {};
  }
}
