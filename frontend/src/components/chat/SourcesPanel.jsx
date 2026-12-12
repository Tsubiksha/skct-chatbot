import React from "react";
import { ExternalLink, FileText, Globe } from "lucide-react";

export function isSafeHttpUrl(url = "") {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function SourceCard({ source, index }) {
  const safeUrl = isSafeHttpUrl(source.url) ? source.url : null;
  const excerpt = source.snippet || source.chunk_text || "";
  const title = source.title || "SKCT Website Page";
  const tag = source.department || source.page_type;

  const inner = (
    <div className="flex h-full flex-col justify-between gap-2">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-skct-primary/10 text-[11px] font-bold text-skct-primary">
              {index + 1}
            </span>
            <span className="truncate text-xs font-bold text-skct-navy">
              {title}
            </span>
          </div>
          {safeUrl && (
            <ExternalLink
              size={13}
              className="mt-0.5 shrink-0 text-slate-400 transition group-hover:text-skct-primary"
            />
          )}
        </div>

        {tag && tag !== "general" && (
          <span className="mt-1.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
            {tag}
          </span>
        )}

        {excerpt && (
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
            {excerpt}
          </p>
        )}
      </div>

      {safeUrl && (
        <div className="flex items-center gap-1.5 truncate pt-1 text-[11px] text-slate-400">
          <Globe size={11} className="shrink-0" />
          <span className="truncate">{safeUrl.replace(/^https?:\/\//, "")}</span>
        </div>
      )}
    </div>
  );

  if (safeUrl) {
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-xl border border-slate-200 bg-skct-surface/60 p-3.5 transition hover:border-skct-primary/40 hover:bg-white hover:shadow-sm"
      >
        {inner}
      </a>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-skct-surface/60 p-3.5">
      {inner}
    </div>
  );
}

export default function SourcesPanel({ sources = [], onClose }) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <FileText size={16} className="text-skct-primary" />
          <h2 className="text-sm font-bold text-skct-navy">Supporting Sources</h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Close
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Official SKCT Pages
          </h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {sources.length}
          </span>
        </div>

        {sources.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-skct-surface/50 p-4 text-xs leading-relaxed text-slate-500">
            Links and excerpts from Sri Krishna College of Technology&apos;s website
            used to answer your question will appear here.
          </div>
        ) : (
          <div className="space-y-2.5">
            {sources.map((src, idx) => (
              <SourceCard key={`${src.url || src.title}-${idx}`} source={src} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
