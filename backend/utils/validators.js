export const CATEGORIES = ["Electrical", "Plumbing", "Wi-Fi", "Mess", "Other"];
export const URGENCIES = ["Low", "Medium", "High"];

const MAX_HISTORY = 30;

// Returns a cleaned message list, or null if the request body is bad
export function cleanMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null;

  const valid = messages.every(
    (m) =>
      m &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.text === "string" &&
      m.text.trim()
  );
  if (!valid || messages[messages.length - 1].role !== "user") return null;

  const recent = messages.slice(-MAX_HISTORY);
  while (recent.length && recent[0].role === "assistant") recent.shift();
  return recent;
}

// Returns a clean ticket object, or null if any required field is missing/invalid
export function cleanTicket(t) {
  if (!t || typeof t !== "object") return null;

  const hostel = String(t.hostel ?? "").trim();
  const room_number = String(t.room_number ?? "").trim();
  const issue_category = CATEGORIES.find(
    (c) => c.toLowerCase() === String(t.issue_category ?? "").trim().toLowerCase()
  );
  const urgency = URGENCIES.find(
    (u) => u.toLowerCase() === String(t.urgency ?? "").trim().toLowerCase()
  );

  if (!hostel || !room_number || !issue_category || !urgency) return null;

  return {
    hostel,
    room_number,
    issue_category,
    urgency,
    description: String(t.description ?? "").trim() || "No description provided",
  };
}
