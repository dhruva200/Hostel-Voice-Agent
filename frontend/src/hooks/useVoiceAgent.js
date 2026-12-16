import { useEffect, useRef, useState } from "react";
import { sendChat } from "../services/api";

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const synth = window.speechSynthesis;

// Small pause after the agent finishes talking, so the mic doesn't catch the tail end
const RESUME_MIC_DELAY_MS = 400;

function pickVoice() {
  const voices = synth.getVoices();
  return (
    voices.find((v) => v.lang === "en-IN") ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null
  );
}

export default function useVoiceAgent({ onTicketSaved } = {}) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | listening | thinking | speaking
  const [interim, setInterim] = useState("");
  const [lastTicket, setLastTicket] = useState(null);
  const [error, setError] = useState("");

  const messagesRef = useRef([]); // always-fresh copy of messages
  const recognitionRef = useRef(null);
  const sessionRef = useRef(0); // bump to cancel anything still in flight
  const completeRef = useRef(false); // true once a ticket was saved
  const onTicketSavedRef = useRef(onTicketSaved);
  onTicketSavedRef.current = onTicketSaved;

  const voiceSupported = Boolean(SpeechRecognition);

  useEffect(() => {
    synth?.getVoices(); // warms up the voice list
    return () => {
      cancelRecognition();
      synth?.cancel();
    };
  }, []);

  function updateMessages(list) {
    messagesRef.current = list;
    setMessages(list);
  }

  function cancelRecognition() {
    const rec = recognitionRef.current;
    if (!rec) return;
    rec.cancelled = true; // its onend / onresult handlers will now do nothing
    recognitionRef.current = null;
    try {
      rec.abort();
    } catch {
      /* already stopped */
    }
  }

  // The mic is switched OFF here, so the agent never hears itself
  function speak(text, onDone) {
    cancelRecognition();

    if (!synth) {
      onDone();
      return;
    }

    const session = sessionRef.current;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    const voice = pickVoice();
    if (voice) utterance.voice = voice;

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (session === sessionRef.current) onDone();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    setStatus("speaking");
    synth.speak(utterance);
  }

  async function sendMessage(text, fromVoice = false) {
    const clean = text.trim();
    if (!clean) return;

    cancelRecognition();
    synth?.cancel();

    // After a finished ticket, the next message starts a brand new complaint
    let base = messagesRef.current;
    if (completeRef.current) {
      base = [];
      completeRef.current = false;
      setLastTicket(null);
    }

    const session = ++sessionRef.current;
    const history = [...base, { role: "user", text: clean }];
    updateMessages(history);
    setInterim("");
    setError("");
    setStatus("thinking");

    try {
      const data = await sendChat(history);
      if (session !== sessionRef.current) return; // user reset / interrupted

      updateMessages([...history, { role: "assistant", text: data.reply }]);

      if (data.isComplete && data.ticket) {
        completeRef.current = true;
        setLastTicket(data.ticket);
        onTicketSavedRef.current?.(data.ticket);
      }

      speak(data.reply, () => {
        // Keep the voice conversation going until the ticket is saved
        if (fromVoice && !data.isComplete) {
          setTimeout(() => {
            if (session === sessionRef.current) startListening();
          }, RESUME_MIC_DELAY_MS);
        } else {
          setStatus("idle");
        }
      });
    } catch (err) {
      if (session !== sessionRef.current) return;
      setError(err.message);
      setStatus("idle");
    }
  }

  function startListening() {
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported here. Use Chrome/Edge, or type below.");
      return;
    }

    cancelRecognition();
    synth?.cancel();
    setError("");

    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    rec.interimResults = true;
    rec.continuous = false; // stops by itself when you pause
    let finalText = "";

    rec.onstart = () => setStatus("listening");

    rec.onresult = (event) => {
      if (rec.cancelled) return;
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += chunk;
        else interimText += chunk;
      }
      setInterim(interimText);
    };

    rec.onerror = (event) => {
      if (rec.cancelled) return;
      if (event.error === "no-speech" || event.error === "aborted") return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setError("Microphone is blocked. Allow it in the address bar, or type below.");
      } else if (event.error === "network") {
        setError("Speech recognition needs an internet connection. You can type instead.");
      } else {
        setError(`Mic error: ${event.error}`);
      }
    };

    rec.onend = () => {
      if (rec.cancelled) return;
      recognitionRef.current = null;
      setInterim("");
      const text = finalText.trim();
      if (text) sendMessage(text, true);
      else setStatus("idle");
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch {
      setStatus("idle");
    }
  }

  function toggleTalk() {
    if (status === "listening") {
      recognitionRef.current?.stop(); // finishes and sends what was heard
    } else if (status === "speaking") {
      sessionRef.current++; // interrupt the agent
      synth?.cancel();
      setStatus("idle");
    } else if (status === "idle") {
      startListening();
    }
  }

  function sendText(text) {
    sendMessage(text, false);
  }

  function reset() {
    sessionRef.current++;
    cancelRecognition();
    synth?.cancel();
    completeRef.current = false;
    updateMessages([]);
    setLastTicket(null);
    setInterim("");
    setError("");
    setStatus("idle");
  }

  return {
    messages,
    status,
    interim,
    lastTicket,
    error,
    voiceSupported,
    toggleTalk,
    sendText,
    reset,
  };
}
