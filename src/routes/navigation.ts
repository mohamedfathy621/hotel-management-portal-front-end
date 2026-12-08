import type { CommonNavaigationLink } from "../Models/CommonModels";
import type { Role } from "../Models/Auth";
import { strings } from "../string";

export interface AppLink extends CommonNavaigationLink {
  /** Roles that see this link; omitted = every role of the portal. */
  roles?: Role[];
}

/** Side menu of the staff portal. Each feature adds its entry here. */
export const staffLinks: AppLink[] = [
  { url: "/dashboard", name: strings.dashboard.en, icon: "bx bxs-dashboard" },
  { url: "/room-service", name: strings.roomService.en, icon: "bx bxs-bell-ring" },
  { url: "/chats", name: strings.chats.en, icon: "bx bxs-chat" },
  { url: "/branches", name: strings.branches.en, icon: "bx bxs-buildings" },
  { url: "/rooms", name: strings.rooms.en, icon: "bx bxs-bed" },
  { url: "/reservations", name: strings.reservations.en, icon: "bx bxs-calendar-check" },
  { url: "/clients", name: strings.clients.en, icon: "bx bxs-group" },
  {
    url: "/activities",
    name: strings.activities.en,
    icon: "bx bx-swim",
    subLinks: [{ url: "/activities/bookings", name: strings.activityBookings.en, icon: "bx bx-calendar-event" }],
  },
  { url: "/restaurants", name: strings.restaurants.en, icon: "bx bxs-food-menu" },
  { url: "/orders", name: strings.orders.en, icon: "bx bxs-receipt" },
  { url: "/attractions", name: strings.attractions.en, icon: "bx bxs-map-alt" },
  {
    url: "/forms",
    name: strings.forms.en,
    icon: "bx bxs-spreadsheet",
    subLinks: [{ url: "/forms/submissions", name: strings.submissions.en, icon: "bx bx-list-check" }],
  },
  { url: "/announcements", name: strings.announcements.en, icon: "bx bxs-megaphone" },
  { url: "/users", name: strings.users.en, icon: "bx bxs-user-account", roles: ["ADMIN"] },
];

/** Side menu of the guest portal. */
export const guestLinks: AppLink[] = [
  { url: "/guest/home", name: strings.myStay.en, icon: "bx bxs-home-heart" },
  { url: "/guest/room-service", name: strings.roomService.en, icon: "bx bxs-bell-ring" },
  { url: "/guest/chats", name: strings.chats.en, icon: "bx bxs-chat" },
  { url: "/guest/restaurants", name: strings.restaurants.en, icon: "bx bxs-food-menu" },
  { url: "/guest/attractions", name: strings.attractions.en, icon: "bx bxs-map-alt" },
  { url: "/guest/forms", name: strings.feedback.en, icon: "bx bxs-message-square-edit" },
];

export function linksForRole(links: AppLink[], role: Role): CommonNavaigationLink[] {
  return links
    .filter((link) => !link.roles || link.roles.includes(role))
    .map(({ roles: _roles, ...link }) => link);
}

/** Landing page after login. */
export function homeForRole(role: Role): string {
  return role === "CLIENT" ? "/guest/home" : "/dashboard";
}
