import { Outlet, useLocation } from "react-router-dom";
import { useMemo, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import { NAV_ITEMS } from "@/stores";
import { useHealth } from "@/hooks/useHealth";

export default function AppLayout() {
  const [navOpen, setNavOpen] = useState(false);
  const { state } = useHealth(15000);

  const location = useLocation();
  const title = useMemo(() => {
    const match = NAV_ITEMS.find((item) =>
      item.path === "/" ? location.pathname === "/" : location.pathname.startsWith(item.path)
    );
    return match?.label ?? "ELGOODIE AI TRADER";
  }, [location.pathname]);

  const shellClass = "app-shell" + (navOpen ? " nav-open" : "");

  return (
    <div className={shellClass}>
      <Sidebar onNavigate={() => setNavOpen(false)} />
      <div className="nav-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />
      <TopBar title={title} health={state} onToggleNav={() => setNavOpen((v) => !v)} />
      <main className="app-main">
        <div className="content-wrap">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
