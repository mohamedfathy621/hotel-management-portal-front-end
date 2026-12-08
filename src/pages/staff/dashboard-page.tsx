import { useNavigate } from "react-router";
import PageHeader from "../../common-components/page-header";
import InfoCard from "../../common-components/info-card";
import { useAppSelector } from "../../hooks";
import { linksForRole, staffLinks } from "../../routes/navigation";
import { strings } from "../../string";

function DashboardPage() {
  const user = useAppSelector((state) => state.auth.user);
  const navigate = useNavigate();
  if (!user) return null;
  const links = linksForRole(staffLinks, user.role).filter((link) => link.url !== "/dashboard");

  return (
    <>
      <PageHeader
        title={`${strings.welcomeBack.en}, ${user.name}`}
        subtitle={strings.staffPortalSubtitle.en}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {links.map((link) => (
          <InfoCard key={link.url} title={link.name} icon={link.icon} onClick={() => navigate(link.url)} />
        ))}
      </div>
    </>
  );
}
export default DashboardPage;
