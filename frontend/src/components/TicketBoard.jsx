import TicketCard from "./TicketCard";

export default function TicketBoard({ tickets, loading, error, onRefresh }) {
  return (
    <section className="board">
      <div className="board-head">
        <h2>Complaint Board ({tickets.length})</h2>
        <button className="link-btn" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      {error && <div className="error">{error}</div>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && !error && tickets.length === 0 && (
        <p className="muted">No complaints yet. Register one using the voice agent above.</p>
      )}

      <div className="board-grid">
        {tickets.map((t) => (
          <TicketCard key={t.ticketId} ticket={t} />
        ))}
      </div>
    </section>
  );
}
