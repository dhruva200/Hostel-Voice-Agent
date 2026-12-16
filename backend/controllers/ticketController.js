import { getAllTickets } from "../services/ticketService.js";

export async function listTickets(req, res) {
  try {
    const tickets = await getAllTickets();
    res.json({ tickets });
  } catch (err) {
    console.error("Ticket list error:", err.message);
    res.status(500).json({ error: "Could not read tickets." });
  }
}
