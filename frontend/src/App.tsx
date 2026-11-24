import { Routes, Route } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import Overview from "@/pages/Overview";
import MarketExplorer from "@/pages/MarketExplorer";
import AIAnalyst from "@/pages/AIAnalyst";
import TradingSignals from "@/pages/TradingSignals";
import AutoTrader from "@/pages/AutoTrader";
import Portfolio from "@/pages/Portfolio";
import BacktestingLab from "@/pages/BacktestingLab";
import TradeJournal from "@/pages/TradeJournal";
import Notifications from "@/pages/Notifications";
import Settings from "@/pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Overview />} />
        <Route path="/market-explorer" element={<MarketExplorer />} />
        <Route path="/ai-analyst" element={<AIAnalyst />} />
        <Route path="/trading-signals" element={<TradingSignals />} />
        <Route path="/auto-trader" element={<AutoTrader />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/backtesting-lab" element={<BacktestingLab />} />
        <Route path="/trade-journal" element={<TradeJournal />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Overview />} />
      </Route>
    </Routes>
  );
}
