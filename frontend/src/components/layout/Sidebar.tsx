import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "@/stores";

interface SidebarProps {
  onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
  return (
    <aside className="app-sidebar">
      <div className="brand">
        <div className="brand-mark">EG</div>
        <div>
          <div className="brand-title">ELGOODIE AI TRADER</div>
          <div className="brand-sub">Phase 1 · Demo</div>
        </div>
      </div>
      <nav className="nav" aria-label="Primary">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              "nav-link" + (isActive ? " active" : "")
            }
            onClick={onNavigate}
          >
            <span className="nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="nav-foot">
        Demo / paper trading only. No live execution.
      </div>
    </aside>
  );
}
