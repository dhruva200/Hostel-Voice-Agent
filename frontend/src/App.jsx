import useVoiceAgent from "./hooks/useVoiceAgent";
import useTickets from "./hooks/useTickets";
import StatusIndicator from "./components/StatusIndicator";
import TalkButton from "./components/TalkButton";
import Transcript from "./components/Transcript";
import TextInput from "./components/TextInput";
import TicketBoard from "./components/TicketBoard";

export default function App() {
  const { tickets, loading, error: boardError, refresh } = useTickets();

  const {
    messages,
    status,
    interim,
    lastTicket,
    error,
    voiceSupported,
    toggleTalk,
    sendText,
    reset,
  } = useVoiceAgent({ onTicketSaved: refresh });

  const busy = status === "thinking";

  return (
    <div className="app">
      <header>
        <h1>Hostel Help Desk</h1>
        <p>Report a maintenance or mess complaint in Hindi, English or Hinglish</p>
      </header>

      <section className="agent">
        <StatusIndicator status={status} />
        <Transcript messages={messages} interim={interim} />

        {!voiceSupported && (
          <div className="error">
            Voice input isn't supported in this browser. Use Chrome or Edge, or type below.
          </div>
        )}
        {error && <div className="error">{error}</div>}
        {lastTicket && (
          <div className="success">
            Complaint registered! Ticket ID: <strong>{lastTicket.ticketId}</strong>
          </div>
        )}

        <div className="controls">
          <TalkButton status={status} disabled={!voiceSupported} onClick={toggleTalk} />
          <button
            className="reset-btn"
            onClick={reset}
            disabled={messages.length === 0 && status === "idle"}
          >
            Reset Conversation
          </button>
        </div>

        <TextInput onSend={sendText} disabled={busy} />
      </section>

      <TicketBoard
        tickets={tickets}
        loading={loading}
        error={boardError}
        onRefresh={refresh}
      />
    </div>
  );
}
