import React from "react";
import {
  BrainCircuit,
  Database,
  Globe,
  Layers,
  Link2,
  Network,
} from "lucide-react";

const METRICS = [
  { key: "scraped_pages", label: "Indexed Pages", icon: Globe },
  { key: "website_chunks", label: "Text Chunks", icon: Layers },
  { key: "entities", label: "Extracted Entities", icon: BrainCircuit },
  { key: "relationships", label: "Relationships", icon: Network },
  { key: "page_links", label: "Page Links", icon: Link2 },
  { key: "fts_total_chunks", label: "FTS5 Indexed", icon: Database },
];

export default function GraphStats({ stats, loading = false }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-skct-navy">
          Knowledge Base Metrics
        </h2>
        <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-skct-primary">
          Live Counts
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {METRICS.map(({ key, label, icon: Icon }) => {
          const val = stats?.[key];
          return (
            <div
              key={key}
              className="rounded-lg border border-slate-200/80 bg-skct-surface/70 px-3 py-2.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Icon size={13} className="text-skct-primary" />
                <span className="truncate">{label}</span>
              </div>
              <div className="mt-1.5 text-lg font-extrabold text-skct-navy">
                {loading ? (
                  <span className="inline-block h-5 w-10 animate-pulse rounded bg-slate-200" />
                ) : val === undefined || val === null ? (
                  "—"
                ) : (
                  val
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
