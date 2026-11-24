import Placeholder from "@/components/common/Placeholder";

export default function Portfolio() {
  return (
    <div className="page-header">
      <h1>Portfolio</h1>
      <Placeholder
        icon="▤"
        title="No positions or balances exist"
        description="The Portfolio view will show demo/paper holdings, cash, PnL and exposure across instruments using decimal-safe monetary representations. Because no execution has occurred, there are no positions or balances to display — the empty state is honest, not a missing load."
        planned={[
          "Holdings and cash aggregation",
          "Realized / unrealized PnL",
          "Exposure by asset class",
        ]}
      />
    </div>
  );
}
