import { useEffect, useRef } from "react";

export default function Transcript({ messages, interim }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, interim]);

  return (
    <div className="transcript">
      {messages.length === 0 && !interim && (
        <p className="hint">
          Try: "BH-1 room 207 ka fan nahi chal raha subah se"
        </p>
      )}

      {messages.map((m, i) => (
        <div key={i} className={`bubble ${m.role}`}>
          {m.text}
        </div>
      ))}

      {interim && <div className="bubble user interim">{interim}</div>}
      <div ref={endRef} />
    </div>
  );
}
