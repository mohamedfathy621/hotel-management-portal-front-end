import { useNavigate } from "react-router";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import { useAppSelector } from "../../hooks";
import { guestLinks, linksForRole } from "../../routes/navigation";
import { formatDate } from "../../Logic/format";
import { strings } from "../../string";

function GuestHomePage() {
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  if (!user) return null;
  const links = linksForRole(guestLinks, user.role).filter((link) => link.url !== "/guest/home");

  return (
    <>
      <PageHeader
        title={`${strings.welcomeGuest.en}, ${user.name}`}
        subtitle={user.expiresAt ? `${strings.accessUntil.en} ${formatDate(user.expiresAt)}` : strings.guestPortalSubtitle.en}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {links.map((link) => (
          <InfoCard key={link.url} title={link.name} icon={link.icon} onClick={() => navigate(link.url)} />
        ))}
      </div>
    </>
  );
}
export default GuestHomePage;
