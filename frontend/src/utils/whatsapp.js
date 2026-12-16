export function buildWhatsappLink(ticket) {
  const when = new Date(ticket.createdAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const text = [
    "*Hostel Complaint*",
    `Ticket: ${ticket.ticketId}`,
    `Hostel: ${ticket.hostel}`,
    `Room: ${ticket.room_number}`,
    `Category: ${ticket.issue_category}`,
    `Urgency: ${ticket.urgency}`,
    `Issue: ${ticket.description}`,
    `Status: ${ticket.status}`,
    `Reported: ${when}`,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
