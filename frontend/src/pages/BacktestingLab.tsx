import Placeholder from "@/components/common/Placeholder";

export default function BacktestingLab() {
  return (
    <div className="page-header">
      <h1>Backtesting Lab</h1>
      <Placeholder
        icon="⟲"
        title="No backtests have been run"
        description="The Backtesting Lab will replay strategies against historical market data with deterministic fills and report performance metrics. No historical data is loaded and no backtest engine runs in Phase 1, so no equity curves or metrics are shown."
        planned={[
          "Historical data ingestion",
          "Deterministic replay engine",
          "Returns, drawdown and hit-rate metrics",
        ]}
      />
    </div>
  );
}
