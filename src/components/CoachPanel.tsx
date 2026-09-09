import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { Send, X, Sparkles } from "lucide-react";
import { Markdown } from "./Markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { shadow } from "@/styles/tokens";

const QUICK_REPLIES: string[] = [
  "Give me an example",
  "Break that into steps",
  "What should I say instead?",
  "What do I do today?",
  "Explain that more simply",
];

const STARTERS = [
  "How do I explain a gap in my resume after incarceration?",
  "What are the best apprenticeship programs for someone starting out?",
  "How do I prepare for a warehouse interview?",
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
      {open && <div className="fixed inset-0 z-40 bg-ink/40" onClick={onClose} />}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full flex-col border-l border-border bg-card sm:w-[26rem] ${shadow.panel} transition-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center bg-brand-grad text-primary-foreground">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-semibold leading-tight">Career Coach</div>
              <div className="text-xs text-muted-foreground">Concordance AI</div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>Hi — I'm your Concordance Career Coach. Ask me anything about:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>Resumes, cover letters, interviews</li>
                <li>Second-chance employers &amp; felony-friendly hiring</li>
                <li>Apprenticeships, unions, trades, CDL</li>
                <li>Career growth &amp; workplace success</li>
              </ul>
              <div className="grid gap-2 pt-2">
                {STARTERS.map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    size="sm"
                    onClick={() => sendMessage({ text: s })}
                    className="h-auto justify-start whitespace-normal py-2 text-left"
                  >
                    {s}
                  </Button>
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
                  className={`max-w-[88%] px-3 py-2 text-sm ${
                    isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {isUser ? <div className="whitespace-pre-wrap">{text}</div> : <Markdown>{text}</Markdown>}
                </div>
              </div>
            );
          })}
          {busy && <div className="animate-pulse text-xs text-muted-foreground">Coach is thinking…</div>}
          {!busy && messages.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_REPLIES.map((q) => (
                <Button
                  key={q}
                  variant="outline"
                  size="sm"
                  onClick={() => sendMessage({ text: q })}
                  className="min-h-0 px-3 py-1.5 text-xs"
                >
                  {q}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border p-3">
          <div className="flex items-end gap-2">
            <Textarea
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
              aria-label="Ask your career coach"
              className="flex-1 resize-none text-sm"
            />
            <Button
              variant="solid"
              size="icon"
              onClick={submit}
              disabled={busy || !input.trim()}
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
}
