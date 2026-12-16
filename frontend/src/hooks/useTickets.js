import { useCallback, useEffect, useState } from "react";
import { fetchTickets } from "../services/api";

const REFRESH_MS = 15000;

export default function useTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const data = await fetchTickets();
      setTickets(data.tickets);
      setError("");
    } catch {
      setError("Could not load tickets. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, REFRESH_MS); // keeps the board "live"
    return () => clearInterval(id);
  }, [refresh]);

  return { tickets, loading, error, refresh };
}
