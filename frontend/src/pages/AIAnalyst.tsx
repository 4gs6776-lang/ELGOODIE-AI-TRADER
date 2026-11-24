import Placeholder from "@/components/common/Placeholder";

export default function AIAnalyst() {
  return (
    <div className="page-header">
      <h1>AI Analyst</h1>
      <Placeholder
        icon="✦"
        title="AI analysis is not implemented"
        description="The hybrid AI begins with a quantitative analysis layer; ML models and human-readable AI explanations arrive in a later phase. No indicators, scores or predictions are produced or displayed here yet."
        planned={[
          "Quantitative indicator engine",
          "ML inference and feature store (later)",
          "Plain-language AI explanations (later)",
        ]}
      />
    </div>
  );
}
