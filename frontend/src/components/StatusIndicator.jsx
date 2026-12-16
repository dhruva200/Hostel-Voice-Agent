const LABELS = {
  idle: "Ready",
  listening: "Listening...",
  thinking: "Thinking...",
  speaking: "Speaking...",
};

export default function StatusIndicator({ status }) {
  return (
    <div className={`status status-${status}`}>
      <span className="status-dot" />
      {LABELS[status]}
    </div>
  );
}
