import { useState, type SetStateAction } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import type { CommonNavaigationLink } from "../Models/CommonModels";
import MainContainer from "./Main-Container";
import ContentContainer from "./content-container";
import SideMenu from "../side-menu/Side-Menu";
import NavBar from "../nav-bar/nav-bar";
import CommonButton from "../common-components/common-button";
import StatusBadge from "../common-components/status-badge";
import { useAppDispatch, useAppSelector } from "../hooks";
import { clearUser } from "../interface-slices/auth-slice";
import appinjector from "../DI";
import { USE_STUBS } from "../Logic/config";
import { roleLabel } from "../Logic/format";
import { strings } from "../string";
import { colors } from "../color";

const authService = appinjector.resolve("IAuthService");

function UserMenu() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const logout = async () => {
    await authService.logout();
    dispatch(clearUser());
    navigate("/login", { replace: true });
  };

  if (!user) return null;
  return (
    <div className="ml-auto flex flex-row items-center gap-4">
      {USE_STUBS && <StatusBadge label={strings.stubMode.en} tone="warning" />}
      <div className="hidden sm:flex flex-col items-end">
        <span className={`text-sm font-semibold ${colors.navBar.userName}`}>{user.name}</span>
        <span className={`text-xs ${colors.navBar.userRole}`}>{roleLabel(user.role)}</span>
      </div>
      <CommonButton type="light" size="basic" onClick={logout}>
        <i className="bx bx-log-out text-lg"></i>
        <span className="hidden sm:inline">{strings.logout.en}</span>
      </CommonButton>
    </div>
  );
}

interface PortalLayoutProps {
  links: CommonNavaigationLink[];
}

/**
 * App shell: desktop side menu + mobile drawer + nav bar (user menu) + routed page (<Outlet/>).
 * The drawer closes itself on navigation (it is "open for" one pathname).
 */
function PortalLayout({ links }: PortalLayoutProps) {
  const { pathname } = useLocation();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const hideSideMenu = openFor !== pathname;

  const setHideSideMenu = (action: SetStateAction<boolean>) => {
    const hide = typeof action === "function" ? action(hideSideMenu) : action;
    setOpenFor(hide ? null : pathname);
  };

  return (
    <MainContainer>
      <div className="hidden lg:flex lg:w-70 shrink-0">
        <div className="fixed z-20">
          <SideMenu hideSideMenu={false} animated={false} links={links}></SideMenu>
        </div>
      </div>
      <div className="flex lg:hidden">
        <SideMenu animated={true} hideSideMenu={hideSideMenu} links={links}></SideMenu>
      </div>

      <ContentContainer dimTheLights={!hideSideMenu} onClick={() => setHideSideMenu(true)}>
        <NavBar
          hideSideMenu={hideSideMenu}
          setHideSideMenu={setHideSideMenu}
          rightSection={<UserMenu />}
        ></NavBar>
        <main className="p-4 md:p-8 min-w-0">
          <Outlet />
        </main>
      </ContentContainer>
    </MainContainer>
  );
}
export default PortalLayout;
