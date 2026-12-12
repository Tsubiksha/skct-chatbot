import React, { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Send } from "lucide-react";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import { SourceCard, isSafeHttpUrl } from "./chat/SourcesPanel.jsx";

export default function ChatWindow({
  messages = [],
  input = "",
  setInput,
  loading = false,
  sources = [],
  graphContext = [],
  backendOnline = true,
  onAsk,
  onSubmit,
}) {
  const bottomRef = useRef(null);
  const showHero = messages.length <= 1;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <main className="flex h-[100dvh] min-w-0 flex-col bg-skct-surface text-slate-900">
      <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
        <div>
          <div className="text-sm font-bold text-skct-navy">SKCT AI Assistant</div>
          <div className="text-[11px] text-slate-500">Your Intelligent Campus Companion</div>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            backendOnline
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-skct-crimson"
          }`}
        >
          {backendOnline ? "Connected" : "Backend Offline"}
        </span>
      </header>

      <section className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          {showHero && <SuggestedQuestions onSelect={onAsk} />}

          {messages.map((message, idx) => {
            const isUser = message.role === "user";
            return (
              <div
                key={message.id || idx}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card ${
                    isUser
                      ? "rounded-br-sm bg-skct-primary text-white"
                      : "rounded-tl-sm border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap break-words">{message.text || message.content}</p>
                  ) : (
                    <div className="skct-prose">
                      <ReactMarkdown
                        components={{
                          a: ({ href, children }) =>
                            isSafeHttpUrl(href) ? (
                              <a href={href} target="_blank" rel="noopener noreferrer">
                                {children}
                              </a>
                            ) : (
                              <span>{children}</span>
                            ),
                        }}
                      >
                        {message.text || message.content || ""}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sources.length > 0 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {sources.map((src, i) => (
                <SourceCard key={`${src.url}-${i}`} source={src} index={i} />
              ))}
            </div>
          )}

          {graphContext.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <div className="mb-2 font-bold text-skct-navy">Knowledge Graph Context</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {graphContext.slice(0, 6).map((row, idx) => (
                  <div key={idx} className="rounded-lg bg-skct-surface p-2.5">
                    <span className="font-semibold text-skct-navy">{row.source || row.source_name}</span>{" "}
                    <span className="text-skct-primary">&rarr; {row.relationship || row.relationship_type} &rarr;</span>{" "}
                    <span className="font-semibold">{row.target || row.target_name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-4 py-3 md:px-6">
        <form
          onSubmit={onSubmit}
          className="mx-auto flex max-w-3xl items-end gap-2 rounded-xl border border-slate-300 bg-white p-2 focus-within:border-skct-primary focus-within:ring-2 focus-within:ring-skct-primary/20"
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onAsk(input);
              }
            }}
            rows={1}
            placeholder="Ask anything about SKCT..."
            className="max-h-32 min-h-[42px] flex-1 resize-none border-0 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-skct-primary text-white transition hover:bg-skct-royal disabled:opacity-40"
            aria-label="Send message"
          >
            <Send size={17} />
          </button>
        </form>
      </footer>
    </main>
  );
}
