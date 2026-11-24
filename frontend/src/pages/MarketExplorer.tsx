import Placeholder from "@/components/common/Placeholder";

export default function MarketExplorer() {
  return (
    <div className="page-header">
      <h1>Market Explorer</h1>
      <Placeholder
        icon="◎"
        title="Market data is not connected"
        description="The Market Explorer will list forex, cryptocurrency, stock and index instruments behind a single normalized schema (OHLCV, quotes). No market-data provider is wired up in Phase 1, so no prices or quotes are shown."
        planned={[
          "Normalized instrument catalog across asset classes",
          "Provider adapters (deferred to a later phase)",
          "Watchlists and quote watch",
        ]}
      />
    </div>
  );
}
