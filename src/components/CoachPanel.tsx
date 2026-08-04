import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { Send, X, Sparkles } from "lucide-react";
import { Markdown } from "./Markdown";

const QUICK_REPLIES: string[] = [
  "Give me an example",
  "Break that into steps",
  "What should I say instead?",
  "What do I do today?",
  "Explain that more simply",
];

export function CoachPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, status } = useChat({
    id: "concordance-coach",
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const busy = status === "submitted" || status === "streaming";

  function submit() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    void sendMessage({ text });
  }

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />}
      <aside
        className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-card border-l border-border z-50 flex flex-col transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-brand-grad grid place-items-center text-primary-foreground">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold leading-tight">Career Coach</div>
              <div className="text-xs text-muted-foreground">Concordance AI</div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-accent rounded-md" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-sm text-muted-foreground space-y-3">
              <p>Hi — I'm your Concordance Career Coach. Ask me anything about:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Resumes, cover letters, interviews</li>
                <li>Second-chance employers & felony-friendly hiring</li>
                <li>Apprenticeships, unions, trades, CDL</li>
                <li>Career growth & workplace success</li>
              </ul>
              <div className="grid gap-2 pt-2">
                {[
                  "How do I explain a gap in my resume after incarceration?",
                  "What are the best apprenticeship programs for someone starting out?",
                  "How do I prepare for a warehouse interview?",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage({ text: s })}
                    className="text-left text-sm border border-border rounded-md p-2 hover:bg-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => {
            const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
            const isUser = m.role === "user";
            return (
              <div key={m.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[88%] rounded-xl px-3 py-2 text-sm ${
                    isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {isUser ? <div className="whitespace-pre-wrap">{text}</div> : <Markdown>{text}</Markdown>}
                </div>
              </div>
            );
          })}
          {busy && (
            <div className="text-xs text-muted-foreground animate-pulse">Coach is thinking…</div>
          )}
          {!busy && messages.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  onClick={() => sendMessage({ text: q })}
                  className="rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:bg-accent hover:border-primary transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>


        <div className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              rows={2}
              placeholder="Ask your career coach…"
              className="flex-1 resize-none rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={submit}
              disabled={busy || !input.trim()}
              className="rounded-md bg-primary text-primary-foreground p-2 disabled:opacity-50"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
