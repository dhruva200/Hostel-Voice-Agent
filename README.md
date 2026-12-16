# Hostel Voice Agent

A browser-based voice agent for a college hostel maintenance and mess complaint system.
Speak (or type) a complaint in Hindi, English or Hinglish. The agent (Gemini) asks short
follow-up questions, confirms the details, and saves a ticket you can forward to the warden
on WhatsApp.

## Features

- Voice loop with the browser's Web Speech API (`en-IN`): Click to Talk, live transcript,
  status indicator (Listening / Thinking / Speaking)
- The mic is switched off while the agent speaks, so it never hears itself
- Text input fallback and a Reset Conversation button
- Collects 4 fields: `hostel`, `room_number`, `issue_category`, `urgency`
- Saves confirmed tickets to `backend/data/tickets.json` (`HST-101`, `HST-102`, ...)
- Live ticket board with a "Send to Warden via WhatsApp" button on every ticket

## Folder structure

```
hostel-voice-agent/
├── README.md
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── routes/         chatRoutes.js, ticketRoutes.js
│   ├── controllers/    chatController.js, ticketController.js
│   ├── services/       geminiService.js, ticketService.js
│   ├── prompts/        systemPrompt.js
│   ├── utils/          safeJson.js, validators.js
│   └── data/           tickets.json
└── frontend/
    ├── index.html, package.json, vite.config.js
    └── src/
        ├── App.jsx, main.jsx, index.css
        ├── components/ StatusIndicator, TalkButton, Transcript, TextInput, TicketBoard, TicketCard
        ├── hooks/      useVoiceAgent.js, useTickets.js
        ├── services/   api.js
        └── utils/      whatsapp.js
```

## Requirements

- Node.js 18 or newer
- Google Chrome or Microsoft Edge (Firefox has no SpeechRecognition; use the text box there)
- A free Gemini API key from https://aistudio.google.com/apikey

## Setup

### 1. Backend

```bash
cd backend
npm install
```

Create your `.env` file:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows Command Prompt
copy .env.example .env
```

Open `backend/.env` and paste your key:

```
GEMINI_API_KEY=AIza...your_real_key...
GEMINI_MODEL=gemini-2.5-flash
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

You should see `Server running on http://localhost:5000`.

### 2. Frontend (open a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in Chrome or Edge and allow the microphone when asked.

## How to use

1. Click **Click to Talk** and say: "BH-1 room 207 ka fan nahi chal raha subah se"
2. The agent asks for anything missing (e.g. urgency), speaking its reply aloud.
3. After it speaks, the mic reopens by itself. Answer, then say "haan" / "yes" to confirm.
4. The ticket is saved, appears on the board, and you can send it to the warden on WhatsApp.

If the mic hears silence, it simply stops. Click the button again to continue.

## API

| Method | Route          | Description |
|--------|----------------|-------------|
| POST   | `/api/chat`    | Body: `{ "messages": [{ "role": "user" \| "assistant", "text": "..." }] }`. Returns `{ "reply", "isComplete", "ticket" }` |
| GET    | `/api/tickets` | Returns `{ "tickets": [...] }`, newest first |

A saved ticket looks like:

```json
{
  "ticketId": "HST-101",
  "hostel": "BH-1",
  "room_number": "207",
  "issue_category": "Electrical",
  "urgency": "Medium",
  "description": "Fan not working since morning",
  "status": "Open",
  "createdAt": "2026-12-15T10:30:00.000Z"
}
```

## Troubleshooting

- **"Gemini error" / 500 from /api/chat**: check `GEMINI_API_KEY` in `backend/.env`, then restart the backend
  (`.env` is only read at startup). If the model name is rejected, set `GEMINI_MODEL` to another Flash model
  available for your key.
- **Mic blocked**: click the lock icon in the address bar, allow Microphone, reload.
- **Mic does nothing**: use Chrome or Edge. Speech recognition needs an internet connection.
- **Board says "Could not load tickets"**: the backend isn't running on port 5000.
- **Changed the backend port?** Update the proxy target in `frontend/vite.config.js` too.

## Customising

- Change the agent's behaviour or languages: `backend/prompts/systemPrompt.js`
- Add hostels or categories: `backend/utils/validators.js` and the prompt
- Swap the JSON file for a real database: `backend/services/ticketService.js` is the only file to change
