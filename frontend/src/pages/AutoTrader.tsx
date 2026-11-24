import Placeholder from "@/components/common/Placeholder";

export default function AutoTrader() {
  return (
    <div className="page-header">
      <h1>Auto Trader</h1>
      <Placeholder
        icon="⚙"
        title="Automatic execution is disabled"
        description="The Auto Trader would route approved signal intent to the demo/paper execution engine. Live execution is blocked by the hard ENABLE_LIVE_EXECUTION safeguard, and the execution engine itself is not implemented in Phase 1. No orders are placed automatically."
        planned={[
          "Demo / paper execution engine",
          "Strategy activation and kill-switch",
          "Per-strategy risk budgets",
        ]}
      />
    </div>
  );
}
