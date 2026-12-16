// Gemini sometimes wraps JSON in ```json fences or adds extra text.
// This never throws: it returns the parsed object, or null.
export function parseModelJson(text) {
  if (typeof text !== "string") return null;

  const cleaned = text.replace(/```(?:json)?/gi, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // fall through and try to cut out the {...} part
  }

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
  return null;
}
