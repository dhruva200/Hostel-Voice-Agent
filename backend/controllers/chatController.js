import { getAgentReply } from "../services/geminiService.js";
import { createTicket } from "../services/ticketService.js";
import { cleanMessages, cleanTicket } from "../utils/validators.js";

export async function handleChat(req, res) {
  const messages = cleanMessages(req.body?.messages);

  if (!messages) {
    return res.status(400).json({
      error: "messages must be a non-empty array of { role: 'user'|'assistant', text } ending with a user message",
    });
  }

  try {
    const result = await getAgentReply(messages);

    if (!result.isComplete) {
      return res.json({ reply: result.reply, isComplete: false, ticket: null });
    }

    // Model says "complete": double-check every field before saving
    const ticketData = cleanTicket(result.ticket);

    if (!ticketData) {
      return res.json({
        reply: "Kuch details adhoori hain. Hostel, room number, issue aur urgency ek baar phir bata do?",
        isComplete: false,
        ticket: null,
      });
    }

    const saved = await createTicket(ticketData);
    console.log("Ticket saved:", saved.ticketId);
    return res.json({ reply: result.reply, isComplete: true, ticket: saved });
  } catch (err) {
    console.error("Chat error:", err.message);
    const busy = err.status === 429;
    return res.status(busy ? 429 : 500).json({
      error: busy
        ? "Gemini is busy (rate limit). Please try again in a few seconds."
        : "Something went wrong talking to Gemini. Check your API key and try again.",
    });
  }
}
