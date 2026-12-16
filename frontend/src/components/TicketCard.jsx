import { buildWhatsappLink } from "../utils/whatsapp";

export default function TicketCard({ ticket }) {
  const when = new Date(ticket.createdAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="ticket-card">
      <div className="ticket-top">
        <strong>{ticket.ticketId}</strong>
        <span className={`badge urgency-${ticket.urgency.toLowerCase()}`}>
          {ticket.urgency}
        </span>
        <span className="badge status">{ticket.status}</span>
      </div>

      <p className="ticket-line">
        {ticket.hostel} · Room {ticket.room_number} · {ticket.issue_category}
      </p>
      <p className="ticket-desc">{ticket.description}</p>
      <p className="ticket-time">{when}</p>

      <a
        className="wa-btn"
        href={buildWhatsappLink(ticket)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Send to Warden via WhatsApp
      </a>
    </div>
  );
}
