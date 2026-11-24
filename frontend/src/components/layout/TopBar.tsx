import StatusBadge from "@/components/common/StatusBadge";
import type { HealthState } from "@/types";

interface TopBarProps {
  title: string;
  health: HealthState;
  onToggleNav: () => void;
}

export default function TopBar({ title, health, onToggleNav }: TopBarProps) {
  return (
    <header className="app-topbar">
      <button
        className="hamburger"
        aria-label="Toggle navigation"
        onClick={onToggleNav}
      >
        ☰
      </button>
      <div className="topbar-title">{title}</div>
      <StatusBadge state={health} />
    </header>
  );
}
