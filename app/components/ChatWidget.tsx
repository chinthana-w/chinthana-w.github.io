"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { CONTACT_EMAIL } from "@/app/lib/constants";

interface Message {
  role: "user" | "assistant";
  text: string;
  escalate?: boolean;
}

const CHAT_API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL ?? "";

const RATE_KEY = "chat_ts";
const RATE_MAX = 20;
const RATE_WINDOW_MS = 3_600_000;

const UNAVAILABLE = "Chat is unavailable right now. Please try again later.";
const BUSY = "Chat is busy right now. Please try again later.";

function isClientRateLimited(): boolean {
  try {
    const stored = localStorage.getItem(RATE_KEY);
    const now = Date.now();
    const timestamps: number[] = stored ? JSON.parse(stored) : [];
    const recent = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
    if (recent.length >= RATE_MAX) return true;
    recent.push(now);
    localStorage.setItem(RATE_KEY, JSON.stringify(recent));
    return false;
  } catch {
    return false;
  }
}

const INITIAL_MESSAGES: Message[] = [
  {
    role: "assistant",
    text: "Hi there! I'm Sif, Chinthana's AI assistant. Ask me anything about his background, skills, or projects.",
  },
  {
    role: "assistant",
    text: "Disclaimer: I'm an experimental AI tool. My responses are generated automatically and may not be fully accurate. Please verify important details directly with Chinthana.",
  },
];

function SifIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" className="w-6 h-6">
      <circle cx="16" cy="16" r="12" fill="currentColor" opacity="0.15" />
      <path d="M10 20 Q16 10 22 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="12" cy="14" r="1.5" fill="currentColor" />
      <circle cx="20" cy="14" r="1.5" fill="currentColor" />
      <path d="M16 6 L17.5 10 L16 9 L14.5 10 Z" fill="currentColor" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path
        fillRule="evenodd"
        d="M5.47 5.47a.75.75 0 0 1 1.06 0L12 10.94l5.47-5.47a.75.75 0 1 1 1.06 1.06L13.06 12l5.47 5.47a.75.75 0 1 1-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 0 1-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

type ServerEvent = {
  token?: string;
  escalate?: boolean;
  done?: boolean;
  error?: string;
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const requestId = useRef(0);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function replaceLast(next: Message) {
    setMessages((prev) => {
      const copy = [...prev];
      copy[copy.length - 1] = next;
      return copy;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const userText = input.trim();
    if (!userText || loading) return;

    if (isClientRateLimited()) {
      setMessages((prev) => [...prev, { role: "assistant", text: "You've reached the hourly message limit. Please try again later." }]);
      return;
    }

    const history = messages
      .filter((item) => !item.escalate && item.text.trim())
      .slice(-6)
      .map((item) => ({ role: item.role, text: item.text }));

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }, { role: "assistant", text: "" }]);
    setLoading(true);
    const id = ++requestId.current;

    if (!CHAT_API_URL) {
      replaceLast({ role: "assistant", text: UNAVAILABLE });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(CHAT_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText, history }),
      });
      if (requestId.current !== id) return;

      if (!res.ok) {
        const text = res.status === 429 ? BUSY : res.status === 400 ? "Please send a shorter question." : UNAVAILABLE;
        replaceLast({ role: "assistant", text });
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        replaceLast({ role: "assistant", text: UNAVAILABLE });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let text = "";
      let finished = false;
      while (!finished) {
        const { done, value } = await reader.read();
        if (requestId.current !== id) return;
        buffer += decoder.decode(value, { stream: !done });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          const line = part.split("\n").find((item) => item.startsWith("data:"));
          if (!line) continue;
          let event: ServerEvent;
          try {
            event = JSON.parse(line.slice(5).trim()) as ServerEvent;
          } catch {
            continue;
          }
          if (event.escalate) {
            replaceLast({ role: "assistant", text: "", escalate: true });
            finished = true;
            break;
          }
          if (event.error) {
            replaceLast({ role: "assistant", text: event.error === "busy" ? BUSY : UNAVAILABLE });
            finished = true;
            break;
          }
          if (event.token) {
            text += event.token;
            replaceLast({ role: "assistant", text });
          }
        }
        if (done) break;
      }
      if (!finished && !text) replaceLast({ role: "assistant", text: "Sorry, I couldn't get a response." });
    } catch {
      if (requestId.current === id) replaceLast({ role: "assistant", text: UNAVAILABLE });
    } finally {
      if (requestId.current === id) setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-32 right-4 z-50 flex flex-col items-end gap-3 lg:bottom-6 lg:right-6">
      {open && (
        <div className="flex flex-col overflow-hidden rounded-2xl shadow-2xl" style={{ width: "320px", background: "#ffffff", border: "1px solid #d2d2d7" }}>
          <div className="flex items-center justify-between px-4 py-3" style={{ background: "#f5f5f7", borderBottom: "1px solid #d2d2d7" }}>
            <div className="flex items-center gap-2">
              <span style={{ color: "#0066cc" }}><SifIcon /></span>
              <span className="text-sm font-semibold" style={{ color: "#1d1d1f" }}>Sif</span>
            </div>
            <button onClick={() => setOpen(false)} style={{ color: "#6e6e73" }} aria-label="Close chat">
              <CloseIcon />
            </button>
          </div>
          <div className="flex flex-col gap-2 overflow-y-auto p-3" style={{ maxHeight: "400px" }}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.escalate ? (
                  <div className="rounded-xl px-3 py-2 text-xs leading-relaxed" style={{ maxWidth: "85%", background: "#f5f5f7", border: "1px solid #d2d2d7", color: "#6e6e73" }}>
                    That&apos;s a great question for Chinthana directly.{" "}
                    <a href={`mailto:${CONTACT_EMAIL}?subject=Question%20from%20Portfolio`} className="font-semibold underline" style={{ color: "#0066cc" }}>
                      Send an email
                    </a>
                  </div>
                ) : m.text ? (
                  <div
                    className="rounded-xl px-3 py-2 text-xs leading-relaxed"
                    style={{
                      maxWidth: "85%",
                      ...(m.role === "user"
                        ? { background: "#0066cc", color: "#ffffff" }
                        : { background: "#f5f5f7", color: "#1d1d1f", border: "1px solid #d2d2d7" }),
                    }}
                  >
                    {m.text}
                  </div>
                ) : null}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-3 py-2 text-xs" style={{ background: "#f5f5f7", color: "#6e6e73", border: "1px solid #d2d2d7" }}>
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
          <form onSubmit={handleSubmit} className="flex gap-2 p-2" style={{ borderTop: "1px solid #d2d2d7" }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              maxLength={500}
              className="flex-1 rounded-lg px-3 py-1.5 text-xs outline-none"
              style={{ background: "#f5f5f7", border: "1px solid #d2d2d7", color: "#1d1d1f" }}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="rounded-full px-3 py-1.5 text-xs font-semibold transition-opacity disabled:opacity-40"
              style={{ background: "#0066cc", color: "#ffffff" }}
            >
              Send
            </button>
          </form>
        </div>
      )}
      <button
        onClick={() => setOpen((value) => !value)}
        className="relative overflow-hidden flex items-center gap-2 px-4 py-3 rounded-full backdrop-blur-xl bg-[#0066cc] border border-[#0057a8] shadow-[0_4px_24px_rgba(0,113,227,0.30),0_2px_12px_rgba(0,0,0,0.10)] text-white transition-all duration-200 hover:scale-105 hover:bg-[#0057a8]"
        aria-label={open ? "Close Sif" : "Ask Sif"}
      >
        <span className="absolute inset-0 rounded-full bg-gradient-to-b from-white/[0.10] to-transparent pointer-events-none" aria-hidden="true" />
        <span className="relative flex items-center gap-2">
          {open ? <CloseIcon /> : <SifIcon />}
          {!open && <span className="text-sm font-semibold pr-1">Ask Sif</span>}
        </span>
      </button>
    </div>
  );
}
