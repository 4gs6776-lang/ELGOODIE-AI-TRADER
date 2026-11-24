import Placeholder from "@/components/common/Placeholder";

export default function TradeJournal() {
  return (
    <div className="page-header">
      <h1>Trade Journal</h1>
      <Placeholder
        icon="✎"
        title="The journal is empty"
        description="The Trade Journal will persist both manual entries and auto-recorded demo trades for review, with UTC timestamps and decimal-safe amounts. No trades have been recorded in Phase 1, so the journal is intentionally empty."
        planned={[
          "Manual and auto trade entries",
          "Tags, notes and review flags",
          "Performance breakdown by tag",
        ]}
      />
    </div>
  );
}
