import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "..", "data", "tickets.json");

async function readTickets() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (err.code === "ENOENT") return []; // file not created yet
    throw err;
  }
}

// Newest first
export async function getAllTickets() {
  const tickets = await readTickets();
  return tickets.reverse();
}

// Writes are queued so two simultaneous requests can't clash on the file
let queue = Promise.resolve();

export function createTicket(data) {
  const job = queue.then(async () => {
    const tickets = await readTickets();

    const lastNumber = tickets.reduce((max, t) => {
      const n = parseInt(String(t.ticketId).replace("HST-", ""), 10);
      return Number.isNaN(n) ? max : Math.max(max, n);
    }, 100);

    const ticket = {
      ticketId: `HST-${lastNumber + 1}`,
      ...data,
      status: "Open",
      createdAt: new Date().toISOString(),
    };

    tickets.push(ticket);
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(tickets, null, 2));
    return ticket;
  });

  queue = job.catch(() => {});
  return job;
}
