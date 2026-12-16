import Ticket from "../models/Ticket.js";
import Counter from "../models/Counter.js";

// Newest first
export async function getAllTickets() {
  return Ticket.find()
    .sort({ createdAt: -1 })
    .select("-_id -__v -updatedAt")
    .lean();
}

export async function createTicket(data) {
  // Atomic counter: two complaints at the same time never get the same ID
  const counter = await Counter.findOneAndUpdate(
    { _id: "ticket" },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const ticket = await Ticket.create({
    ticketId: `HST-${100 + counter.seq}`, // first ticket = HST-101
    ...data,
  });

  return ticket.toJSON();
}