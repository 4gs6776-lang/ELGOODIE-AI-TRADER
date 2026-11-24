import Placeholder from "@/components/common/Placeholder";

export default function TradingSignals() {
  return (
    <div className="page-header">
      <h1>Trading Signals</h1>
      <Placeholder
        icon="↯"
        title="No signals are generated"
        description="Strategies consume analysis output to emit signal intent, which then passes a risk gate. No strategies are running in Phase 1, so no signals — long, short, exit or otherwise — are shown. Nothing here fabricates a signal."
        planned={[
          "Strategy definitions and parameters",
          "Signal intent pipeline (analysis → risk → execution)",
          "Signal history and ack/decay",
        ]}
      />
    </div>
  );
}
