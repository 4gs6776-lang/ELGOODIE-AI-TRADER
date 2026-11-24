/**
 * Application state registry.
 *
 * Phase 1 keeps only the canonical navigation config here. A dedicated store
 * (e.g. Zustand) for auth, portfolio, and signal state will be added in later
 * phases. No fabricated domain state lives here.
 */

import type { NavItem } from "@/types";

export const NAV_ITEMS: NavItem[] = [
  { path: "/", label: "Overview", icon: "◈" },
  { path: "/market-explorer", label: "Market Explorer", icon: "◎" },
  { path: "/ai-analyst", label: "AI Analyst", icon: "✦" },
  { path: "/trading-signals", label: "Trading Signals", icon: "↯" },
  { path: "/auto-trader", label: "Auto Trader", icon: "⚙" },
  { path: "/portfolio", label: "Portfolio", icon: "▤" },
  { path: "/backtesting-lab", label: "Backtesting Lab", icon: "⟲" },
  { path: "/trade-journal", label: "Trade Journal", icon: "✎" },
  { path: "/notifications", label: "Notifications", icon: "🔔" },
  { path: "/settings", label: "Settings", icon: "☰" },
];
