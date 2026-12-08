import { useNavigate } from "react-router";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import { useAppSelector } from "../../hooks";
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { useSocketEvent } from "../../Logic/hooks/useSocketEvent";
import { linksForRole, staffLinks } from "../../routes/navigation";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const roomServiceService = appinjector.resolve("IRoomServiceService");
const roomService = appinjector.resolve("IRoomService");
const reservationService = appinjector.resolve("IReservationService");
const clientService = appinjector.resolve("IClientService");

/** Totals come from list `meta.total` (limit 1), so the dashboard stays cheap. */
function loadStats() {
  const total = (p: Promise<{ meta: { total: number } }>) => p.then((r) => r.meta.total).catch(() => null);
  return Promise.all([
    total(roomServiceService.list({ status: "PENDING", limit: 1 })),
    total(roomService.list({ available: true, limit: 1 })),
    total(reservationService.list({ limit: 1 })),
    total(clientService.list({ limit: 1 })),
  ]).then(([pending, availableRooms, reservations, clients]) => ({ pending, availableRooms, reservations, clients }));
}

function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  const stats = useAsyncData(loadStats);
  useSocketEvent("room_service:requested", () => stats.reload());
  useSocketEvent("room_service:resolved", () => stats.reload());
  if (!user) return null;

  const links = linksForRole(staffLinks, user.role).filter((link) => link.url !== "/dashboard");
  const value = (n: number | null | undefined) => (stats.loading ? "…" : (n ?? "—"));

  return (
    <>
      <PageHeader title={`${strings.welcomeBack.en}, ${user.name}`} subtitle={strings.staffPortalSubtitle.en} />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <InfoCard title={strings.pendingRoomService.en} icon="bx bx-bell" value={value(stats.data?.pending)} onClick={() => navigate("/room-service")} />
        <InfoCard title={strings.availableRooms.en} icon="bx bx-bed" value={value(stats.data?.availableRooms)} onClick={() => navigate("/rooms")} />
        <InfoCard title={strings.reservations.en} icon="bx bx-calendar-check" value={value(stats.data?.reservations)} onClick={() => navigate("/reservations")} />
        <InfoCard title={strings.clients.en} icon="bx bx-group" value={value(stats.data?.clients)} onClick={() => navigate("/clients")} />
      </div>
      <h2 className={`text-sm font-semibold mb-3 ${colors.form.sectionTitle}`}>{strings.quickLinks.en}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {links.map((link) => (
          <InfoCard key={link.url} title={link.name} icon={link.icon} onClick={() => navigate(link.url)} />
        ))}
      </div>
    </>
  );
}
export default DashboardPage;
