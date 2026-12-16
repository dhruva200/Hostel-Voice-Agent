const TEXT = {
  idle: "Click to Talk",
  listening: "Stop",
  thinking: "Please wait...",
  speaking: "Tap to Interrupt",
};

export default function TalkButton({ status, disabled, onClick }) {
  return (
    <button
      className={`talk-btn talk-${status}`}
      onClick={onClick}
      disabled={disabled || status === "thinking"}
    >
      <span>🎙️</span> {TEXT[status]}
    </button>
  );
}
