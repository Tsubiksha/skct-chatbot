import React, { useEffect, useRef } from "react";
import { AlertCircle, Mic, MicOff, Send, Square } from "lucide-react";

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onStop,
  loading = false,
  sttSupported = false,
  isListening = false,
  onToggleListening,
  voiceError = "",
  onClearVoiceError,
}) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      152
    )}px`;
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim()) {
        onSubmit();
      }
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white/95 px-3 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto max-w-3xl">
        {voiceError && (
          <div
            role="status"
            className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-900"
          >
            <span className="flex items-center gap-1.5">
              <AlertCircle size={13} className="shrink-0 text-amber-600" />
              {voiceError}
            </span>
            {onClearVoiceError && (
              <button
                type="button"
                onClick={onClearVoiceError}
                className="font-semibold text-amber-800 hover:underline"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {isListening && (
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-skct-crimson">
            <span className="h-2 w-2 animate-ping rounded-full bg-skct-crimson" />
            Listening... speak your question about SKCT
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!loading && value.trim()) onSubmit();
          }}
          className="flex items-end gap-2 rounded-xl border border-slate-300 bg-white p-2 shadow-sm transition focus-within:border-skct-primary focus-within:ring-2 focus-within:ring-skct-primary/20"
        >
          <label htmlFor="chat-composer-input" className="sr-only">
            Ask a question about Sri Krishna College of Technology
          </label>
          <textarea
            id="chat-composer-input"
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            rows={1}
            placeholder="Ask anything about SKCT (admissions, departments, placements, campus)..."
            className="max-h-36 min-h-[42px] flex-1 resize-none border-0 bg-transparent px-2.5 py-2 text-sm leading-6 text-slate-900 placeholder:text-slate-400 outline-none disabled:opacity-60 sm:text-[15px]"
          />

          <div className="flex shrink-0 items-center gap-1.5">
            {sttSupported && (
              <button
                type="button"
                onClick={onToggleListening}
                disabled={loading}
                aria-label={isListening ? "Stop voice input" : "Start voice input"}
                title={isListening ? "Stop listening" : "Speak your question"}
                className={`grid h-10 w-10 place-items-center rounded-lg border transition ${
                  isListening
                    ? "border-skct-crimson bg-red-50 text-skct-crimson"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-skct-navy"
                } disabled:opacity-40`}
              >
                {isListening ? <MicOff size={17} /> : <Mic size={17} />}
              </button>
            )}

            {loading ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generation"
                title="Stop generating"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-skct-crimson px-3 text-xs font-bold text-white transition hover:bg-skct-crimson-dark"
              >
                <Square size={13} className="fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!value.trim()}
                aria-label="Send message"
                className="grid h-10 w-10 place-items-center rounded-lg bg-skct-primary text-white transition hover:bg-skct-royal disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Send size={17} />
              </button>
            )}
          </div>
        </form>

        <p className="mt-1.5 text-center text-[11px] text-slate-500">
          Enter to send &middot; Shift + Enter for new line &middot; Grounded in{" "}
          <a
            href="https://skct.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-skct-primary hover:underline"
          >
            skct.edu.in
          </a>{" "}
          content
        </p>
      </div>
    </div>
  );
}

