import React, { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileText,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from "lucide-react";
import { isSafeHttpUrl, SourceCard } from "./SourcesPanel";

/**
 * Splits markdown into prose chunks and GFM pipe-tables so tables render cleanly
 * without requiring extra markdown plugins or unsafe HTML.
 */
function parseMarkdownBlocks(text = "") {
  const lines = String(text).split(/\r?\n/);
  const blocks = [];
  let buffer = [];
  let i = 0;

  const flushProse = () => {
    if (buffer.length) {
      blocks.push({ type: "prose", content: buffer.join("\n") });
      buffer = [];
    }
  };

  while (i < lines.length) {
    const line = lines[i];
    const next = lines[i + 1];
    const isTableStart =
      line.includes("|") &&
      next &&
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(next);

    if (isTableStart) {
      flushProse();
      const splitRow = (rowStr) =>
        rowStr
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        rows.push(splitRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    buffer.push(line);
    i += 1;
  }

  flushProse();
  return blocks;
}

function SafeMarkdown({ content }) {
  const blocks = useMemo(() => parseMarkdownBlocks(content), [content]);

  const markdownComponents = useMemo(
    () => ({
      a: ({ href, children }) => {
        if (!isSafeHttpUrl(href)) {
          return <span className="font-medium text-slate-700">{children}</span>;
        }
        return (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        );
      },
    }),
    []
  );

  return (
    <div className="skct-prose break-words">
      {blocks.map((block, idx) =>
        block.type === "table" ? (
          <table key={idx}>
            <thead>
              <tr>
                {block.headers.map((h, hIdx) => (
                  <th key={hIdx}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {block.headers.map((_, cIdx) => (
                    <td key={cIdx}>{row[cIdx] ?? ""}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <ReactMarkdown key={idx} components={markdownComponents}>
            {block.content}
          </ReactMarkdown>
        )
      )}
    </div>
  );
}

function cleanAssistantContent(content = "") {
  const lines = String(content).split(/\r?\n/);
  const cleaned = [];
  for (const line of lines) {
    if (/^(?:📌|📊)?\s*sources?:/i.test(line.trim())) break;
    cleaned.push(line.replace(/^(?:🎓|📍)?\s*answer:\s*/i, ""));
  }
  return cleaned.join("\n").trim();
}

export default function ChatMessage({
  message,
  isStreaming = false,
  feedback,
  onFeedback,
  onRegenerate,
  onRetry,
  onInspectSources,
  ttsSupported,
  isSpeaking,
  onToggleSpeak,
}) {
  const [copied, setCopied] = useState(false);
  const [sourcesExpanded, setSourcesExpanded] = useState(false);

  const isUser = message.role === "user";
  const isError = Boolean(message.isError);
  const displayContent = isUser
    ? message.content
    : cleanAssistantContent(message.content) ||
      (isStreaming ? "" : "I could not find this information in the SKCT website data.");
  const sources = Array.isArray(message.sources) ? message.sources : [];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isUser) {
    return (
      <div className="flex justify-end animate-[fadeIn_160ms_ease-out]">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-skct-primary px-4 py-3 text-sm leading-relaxed text-white shadow-sm sm:max-w-[72%] sm:text-[15px]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-[fadeIn_180ms_ease-out]">
      <div className="mt-0.5 hidden h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-sm sm:grid">
        <img
          src="/skct/skct-emblem.png"
          alt="SKCT AI"
          className="h-full w-full rounded-full object-contain"
        />
      </div>

      <div
        className={`min-w-0 flex-1 rounded-2xl rounded-tl-sm border px-4 py-3.5 shadow-card sm:px-5 sm:py-4 ${
          isError
            ? "border-red-200 bg-red-50/70"
            : "border-slate-200 bg-white"
        }`}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-skct-primary">
            SKCT AI Assistant
          </span>
          {sources.length > 0 && onInspectSources && (
            <button
              type="button"
              onClick={() => onInspectSources(message)}
              className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-skct-primary transition hover:bg-blue-100"
            >
              <FileText size={11} />
              {sources.length} {sources.length === 1 ? "Source" : "Sources"}
            </button>
          )}
        </div>

        {isError ? (
          <div className="flex flex-col gap-3 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-skct-crimson" />
              <span>{message.content}</span>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-800 transition hover:bg-red-100"
              >
                <RefreshCw size={12} />
                Retry
              </button>
            )}
          </div>
        ) : (
          <>
            <SafeMarkdown content={displayContent} />
            {isStreaming && (
              <span
                className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-skct-primary align-middle"
                aria-label="Generating response"
              />
            )}

            {/* Collapsible Source Citations */}
            {sources.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSourcesExpanded((v) => !v)}
                  aria-expanded={sourcesExpanded}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-skct-navy transition hover:text-skct-primary"
                >
                  {sourcesExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <FileText size={13} className="text-skct-primary" />
                  Supporting Sources ({sources.length})
                </button>

                {sourcesExpanded && (
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {sources.map((src, idx) => (
                      <SourceCard
                        key={`${src.url || src.title}-${idx}`}
                        source={src}
                        index={idx}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action Toolbar */}
            {!isStreaming && (
              <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition hover:bg-slate-100 hover:text-skct-navy"
                  aria-label="Copy response"
                >
                  {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>

                {onRegenerate && (
                  <button
                    type="button"
                    onClick={onRegenerate}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition hover:bg-slate-100 hover:text-skct-navy"
                    aria-label="Regenerate response"
                  >
                    <RefreshCw size={13} />
                    <span>Regenerate</span>
                  </button>
                )}

                {ttsSupported && onToggleSpeak && (
                  <button
                    type="button"
                    onClick={onToggleSpeak}
                    className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium transition ${
                      isSpeaking
                        ? "bg-blue-50 text-skct-primary"
                        : "hover:bg-slate-100 hover:text-skct-navy"
                    }`}
                    aria-label={isSpeaking ? "Stop reading aloud" : "Read response aloud"}
                  >
                    {isSpeaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    <span>{isSpeaking ? "Stop Audio" : "Read Aloud"}</span>
                  </button>
                )}

                {onFeedback && (
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onFeedback("up")}
                      aria-label="Mark response helpful"
                      aria-pressed={feedback === "up"}
                      className={`grid h-7 w-7 place-items-center rounded-md transition ${
                        feedback === "up"
                          ? "bg-emerald-50 text-emerald-700"
                          : "hover:bg-slate-100 hover:text-skct-navy"
                      }`}
                    >
                      <ThumbsUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onFeedback("down")}
                      aria-label="Mark response unhelpful"
                      aria-pressed={feedback === "down"}
                      className={`grid h-7 w-7 place-items-center rounded-md transition ${
                        feedback === "down"
                          ? "bg-red-50 text-skct-crimson"
                          : "hover:bg-slate-100 hover:text-skct-navy"
                      }`}
                    >
                      <ThumbsDown size={13} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

