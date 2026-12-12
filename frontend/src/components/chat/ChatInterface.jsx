import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Send, Square } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { API_BASE_URL } from "../../lib/api";
import { SourceCard, isSafeHttpUrl } from "./SourcesPanel";
import SuggestedQuestions from "../SuggestedQuestions";

export default function ChatInterface() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [messages]);

  const sendQuestion = async (questionText) => {
    const question = (questionText || "").trim();
    if (!question || isLoading) return;

    setInput("");
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: question }]);

    const botId = `bot-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: botId, role: "assistant", content: "", sources: [], streaming: true },
    ]);

    try {
      const controller = new AbortController();
      abortRef.current = controller;
      const token = localStorage.getItem("skct_admin_token");

      const res = await fetch(`${API_BASE_URL}/api/graph-rag/chat/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: question }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const fallback = await fetch(`${API_BASE_URL}/api/graph-rag/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ message: question }),
        });
        const data = await fallback.json();
        const result = data.data || data;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botId
              ? {
                  ...msg,
                  content: result.answer || "No answer returned.",
                  sources: result.sources || [],
                  streaming: false,
                }
              : msg
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((msg) => (msg.id === botId ? { ...msg, content: buffer } : msg))
        );
      }

      setMessages((prev) =>
        prev.map((msg) => (msg.id === botId ? { ...msg, streaming: false } : msg))
      );
    } catch (err) {
      if (err.name === "AbortError") return;
      setInput(question);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === botId
            ? {
                ...msg,
                content:
                  "Unable to connect to the backend service. Please ensure the server is running.",
                streaming: false,
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
  };

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col px-4 pb-4">
      <div className="flex-1 space-y-5 overflow-y-auto py-6">
        {messages.length === 0 ? (
          <SuggestedQuestions onSelect={sendQuestion} />
        ) : (
          messages.map((msg, idx) => (
            <div
              key={msg.id || idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-card ${
                  msg.role === "user"
                    ? "rounded-br-sm bg-skct-primary text-white"
                    : "w-full rounded-tl-sm border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {msg.role === "assistant" ? (
                  <div>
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
                        {msg.content || ""}
                      </ReactMarkdown>
                    </div>
                    {msg.sources?.length > 0 && (
                      <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2">
                        {msg.sources.map((src, i) => (
                          <SourceCard key={i} source={src} index={i} />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white p-2 shadow-sm focus-within:border-skct-primary focus-within:ring-2 focus-within:ring-skct-primary/20"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about SKCT..."
          disabled={isLoading}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
        {isLoading && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="inline-flex items-center gap-1 rounded-lg bg-skct-crimson px-3 py-2 text-xs font-bold text-white"
          >
            <Square size={12} /> Stop
          </button>
        )}
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="grid h-10 w-10 place-items-center rounded-lg bg-skct-primary text-white disabled:opacity-40"
          aria-label="Send"
        >
          {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </form>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
        <AlertCircle size={12} />
        Answers are grounded in skct.edu.in content. Verify critical information officially.
      </p>
    </div>
  );
}
