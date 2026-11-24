interface PlaceholderProps {
  icon?: string;
  title: string;
  description: string;
  planned?: string[];
}

/**
 * Honest "not implemented yet" panel. Used by every unimplemented page so the
 * shell never fabricates prices, balances, signals or performance.
 */
export default function Placeholder({
  icon = "◎",
  title,
  description,
  planned,
}: PlaceholderProps) {
  return (
    <div className="panel placeholder">
      <div className="placeholder-icon" aria-hidden="true">
        {icon}
      </div>
      <div className="placeholder-heading">{title}</div>
      <p className="placeholder-body">{description}</p>
      {planned && planned.length > 0 ? (
        <ul className="placeholder-list">
          {planned.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      ) : null}
      <div className="notice">
        Not implemented in Phase 1. This area intentionally shows no live or
        simulated data.
      </div>
    </div>
  );
}
