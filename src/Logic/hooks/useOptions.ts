import appinjector from "../../DI";
import type { DropDownOption } from "../../common-components/drop-down-menu";
import { useAsyncData } from "./useAsyncData";
import { roomTypeLabel } from "../format";

const branchService = appinjector.resolve("IBranchService");

/** Up to 100 branches as DropDownMenu options. Pass a different key to force a refresh. */
export function useBranchOptions(key = "branches") {
  const { data } = useAsyncData<DropDownOption[]>(
    () =>
      branchService
        .list({ limit: 100 })
        .then((result) => result.items.map((branch) => ({ id: branch.id, name: branch.name }))),
    key,
  );
  return data ?? [];
}

/** Picks the option with `id` (or null) — DropDownMenu wants the option object. */
export function optionById(options: DropDownOption[], id: string | null | undefined) {
  return options.find((option) => option.id === id) ?? null;
}

const roomService = appinjector.resolve("IRoomService");
const clientService = appinjector.resolve("IClientService");

/**
 * Rooms of a branch as options ("201 · King"). `availableOnly` keeps free rooms plus
 * `keepRoomId` (the room currently assigned, when editing).
 */
export function useRoomOptions(branchId: string | null | undefined, availableOnly = true, keepRoomId?: string | null) {
  const { data } = useAsyncData(
    () =>
      branchId
        ? roomService.list({ branchId, limit: 100 }).then((result) => result.items)
        : Promise.resolve([]),
    `rooms-${branchId ?? ""}`,
  );
  return (data ?? [])
    .filter((room) => !availableOnly || room.reservationId === null || room.id === keepRoomId)
    .map((room) => ({ id: room.id, name: `${room.roomNumber} · ${roomTypeLabel(room.type)}` }));
}

/** SearchBar searchFunction for clients ("Name · email"). */
export function searchClients(text: string) {
  return clientService
    .list({ search: text, limit: 10 })
    .then((result) => result.items.map((client) => ({ id: client.id, name: `${client.name} · ${client.email}` })));
}

const activityService = appinjector.resolve("IActivityService");

/** Up to 100 activities as options ("Spa day · 800.00"). */
export function useActivityOptions(key = "activities") {
  const { data } = useAsyncData<DropDownOption[]>(
    () =>
      activityService
        .list({ limit: 100 })
        .then((result) => result.items.map((a) => ({ id: a.id, name: `${a.name} · ${a.price}` }))),
    key,
  );
  return data ?? [];
}

const restaurantService = appinjector.resolve("IRestaurantService");

/** Up to 100 restaurants as options. */
export function useRestaurantOptions(key = "restaurants") {
  const { data } = useAsyncData<DropDownOption[]>(
    () =>
      restaurantService
        .list({ limit: 100 })
        .then((result) => result.items.map((r) => ({ id: r.id, name: r.branch ? `${r.name} · ${r.branch.name}` : r.name }))),
    key,
  );
  return data ?? [];
}

/** The menu of a restaurant (empty when no id). */
export function useRestaurantMenu(restaurantId: string | null | undefined) {
  const { data, loading } = useAsyncData(
    () => (restaurantId ? restaurantService.getById(restaurantId).then((r) => r.items ?? []) : Promise.resolve([])),
    `menu-${restaurantId ?? ""}`,
  );
  return { items: data ?? [], loading };
}
