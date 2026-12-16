# Hostel Voice Agent

A browser-based voice agent for a college hostel maintenance and mess complaint system.
Speak (or type) a complaint in Hindi, English or Hinglish. The agent, powered by Gemini, asks
short follow-up questions, confirms the details, saves a structured ticket to MongoDB Atlas,
and lets you forward it to the warden on WhatsApp.

**Live demo:** https://frontend-three-phi-53.vercel.app/

---

## Project Note

### Who it is for and why I picked this use case
This is built for college hostel students, like me and my hostelmates. When a fan stops working,
the Wi-Fi drops or there is a mess issue, nobody wants to fill out a long form or chase the warden.
Speaking in natural Hinglish is much faster. At the end of the conversation the agent logs a
structured ticket and gives a pre-filled WhatsApp message to notify the warden.

### What broke, and what I did about it
- **Ticket storage failed after deployment.** I first stored tickets in a local `tickets.json` file.
  Serverless hosting like Vercel has no persistent disk, so saving tickets threw errors.
  I fixed it by creating a MongoDB Atlas cluster and a Ticket schema, and connecting through
  `MONGODB_URI`.
- **The frontend could not reach the backend.** Locally, Vite's proxy forwards `/api` to the
  Express server. Once deployed, that proxy no longer exists, so the ticket board failed to load.
  I added a `vercel.json` that rewrites `/api/:path*` to the deployed backend and everything else
  to `/index.html`.
- **CORS and environment variables.** I had to set `CLIENT_ORIGIN` and the Gemini and MongoDB
  variables on the backend host, then redeploy, before the full flow worked.

### What happened when someone else tried it
> TODO: add 2-3 lines about what a friend or roommate said when they tested it, for example
> which complaint they spoke, whether it understood their Hinglish, and anything that felt
> awkward or broke.

### What I would build next with one more week
- Replace the browser's Web Speech API with a dedicated speech model (such as Whisper or
  Deepgram) for better Hinglish accuracy in noisy hostel rooms.
- Send WhatsApp or email notifications from the backend, so nobody has to tap a button.
- Add a simple warden view to move tickets from `Open` to `In Progress` to `Resolved`.

### Tools and AI systems used
- **Stack:** React (Vite), Node.js, Express, MongoDB Atlas, Web Speech API, Google Gemini API,
  deployed on Vercel.
- **AI tools:** Claude to scaffold the modular codebase, and Gemini to debug the Vercel routing
  and MongoDB Atlas setup.

---

## Features

- Voice loop using the browser's Web Speech API (`en-IN`): Click to Talk, live transcript, and a
  Listening / Thinking / Speaking status indicator
- The mic is switched off while the agent speaks, so it never hears itself
- Text input fallback and a Reset Conversation button
- Collects 4 fields: `hostel`, `room_number`, `issue_category`, `urgency`
- Saves confirmed tickets to MongoDB Atlas with IDs like `HST-101`, `HST-102`
- Live ticket board with a "Send to Warden via WhatsApp" button on every ticket

## Folder structure

```
hostel-voice-agent/
├── README.md
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── config/        db.js
│   ├── models/        Ticket.js, Counter.js
│   ├── routes/        chatRoutes.js, ticketRoutes.js
│   ├── controllers/   chatController.js, ticketController.js
│   ├── services/      geminiService.js, ticketService.js
│   ├── prompts/       systemPrompt.js
│   └── utils/         safeJson.js, validators.js
└── frontend/
    ├── index.html, package.json, vite.config.js, vercel.json
    └── src/
        ├── App.jsx, main.jsx, index.css
        ├── components/  StatusIndicator, TalkButton, Transcript, TextInput, TicketBoard, TicketCard
        ├── hooks/       useVoiceAgent.js, useTickets.js
        ├── services/    api.js
        └── utils/       whatsapp.js
```

## Requirements

- Node.js 18 or newer
- Google Chrome or Microsoft Edge (Firefox has no SpeechRecognition, so use the text box there)
- A free Gemini API key from https://aistudio.google.com/apikey
- A MongoDB Atlas connection string

## Run locally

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

Fill in `backend/.env`:

| Variable | Description |
|----------|-------------|
| `GEMINI_API_KEY` | Your Gemini API key |
| `GEMINI_MODEL` | Model name, e.g. `gemini-2.5-flash` |
| `MONGODB_URI` | e.g. `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/hostel-voice-agent` |
| `PORT` | Backend port, default `5000` |
| `CLIENT_ORIGIN` | Frontend URL, `http://localhost:5173` locally |

Start the backend:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on http://localhost:5000`.

### 2. Frontend (second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in Chrome or Edge and allow the microphone when asked.

## How to use

1. Click **Click to Talk** and say: "BH-1 room 207 ka fan nahi chal raha subah se"
2. The agent asks for anything missing, such as urgency, and speaks its reply aloud.
3. After it speaks, the mic reopens by itself. Answer, then say "haan" or "yes" to confirm.
4. The ticket is saved to MongoDB, appears on the board, and can be sent to the warden on WhatsApp.

If the mic hears silence it stops. Click the button again to continue.

## Deployment

1. **Backend:** deploy the `backend/` folder to a Node host and set `GEMINI_API_KEY`,
   `GEMINI_MODEL`, `MONGODB_URI` and `CLIENT_ORIGIN` (your frontend URL, no trailing slash).
   In MongoDB Atlas, allow the host's IP under Network Access.
2. **Frontend:** deploy the `frontend/` folder to Vercel, with this `frontend/vercel.json`:

```json
{
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://YOUR-BACKEND-URL/api/:path*" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Replace `YOUR-BACKEND-URL` with your deployed backend address.

## API

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/chat` | Body: `{ "messages": [{ "role": "user" \| "assistant", "text": "..." }] }`. Returns `{ "reply", "isComplete", "ticket" }` |
| GET | `/api/tickets` | Returns `{ "tickets": [...] }`, newest first |

A saved ticket looks like this:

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

- **500 from `/api/chat`:** check `GEMINI_API_KEY`, then restart the backend, since `.env` is only
  read at startup. If the model name is rejected, set `GEMINI_MODEL` to another Flash model
  available for your key.
- **"MongoDB connection failed":** check the password in `MONGODB_URI` and that Atlas Network
  Access allows your IP.
- **Board says "Could not load tickets":** make sure the backend is running and `MONGODB_URI` is
  valid. On the deployed site, check the `vercel.json` rewrite URL.
- **Mic blocked:** click the lock icon in the address bar, allow Microphone, and reload.
- **Mic does nothing:** use Chrome or Edge. Speech recognition needs an internet connection.
- **Changed the backend port locally?** Update the proxy target in `frontend/vite.config.js` too.

## Customising

- Change the agent's behaviour or languages: `backend/prompts/systemPrompt.js`
- Add hostels or categories: `backend/utils/validators.js` and the prompt
- Change ticket storage or schema: `backend/services/ticketService.js` and `backend/models/Ticket.js`
