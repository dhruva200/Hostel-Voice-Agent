import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_PROMPT } from "../prompts/systemPrompt.js";
import { parseModelJson } from "../utils/safeJson.js";
import { CATEGORIES, URGENCIES } from "../utils/validators.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const FALLBACK = {
  reply: "Sorry, samajh nahi aaya. Ek baar phir bolna?",
  isComplete: false,
  ticket: null,
};

// Asks Gemini to follow this JSON shape
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    isComplete: { type: Type.BOOLEAN },
    ticket: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        hostel: { type: Type.STRING },
        room_number: { type: Type.STRING },
        issue_category: { type: Type.STRING, enum: CATEGORIES },
        urgency: { type: Type.STRING, enum: URGENCIES },
        description: { type: Type.STRING },
      },
      required: ["hostel", "room_number", "issue_category", "urgency", "description"],
    },
  },
  required: ["reply", "isComplete", "ticket"],
};

export async function getAgentReply(messages) {
  // Frontend uses "assistant"; Gemini expects "model"
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema,
      temperature: 0.4,
    },
  });

  // Never trust the raw text: strip fences / extra text, then check the shape
  const parsed = parseModelJson(response.text);
  if (!parsed || typeof parsed.reply !== "string" || !parsed.reply.trim()) {
    return FALLBACK;
  }

  return {
    reply: parsed.reply.trim(),
    isComplete: parsed.isComplete === true,
    ticket: parsed.ticket && typeof parsed.ticket === "object" ? parsed.ticket : null,
  };
}
