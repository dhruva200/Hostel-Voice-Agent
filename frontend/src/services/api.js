const BASE_URL = import.meta.env.VITE_API_URL || "";

async function request(url, options) {
  const res = await fetch(BASE_URL + url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Server error");
  return data;
}

// -> { reply, isComplete, ticket }
export function sendChat(messages) {
  return request("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
}

// -> { tickets: [...] }
export function fetchTickets() {
  return request("/api/tickets");
}
