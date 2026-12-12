import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  CircleOff,
  Loader2,
  Server,
} from "lucide-react";

function StatusBadge({ value }) {
  const normalized = String(value || "unknown").toLowerCase();
  const isOk = ["online", "active", "enabled", "initialized", "ok"].includes(
    normalized
  );
  const isNeutral = ["empty", "not-initialized", "checking"].includes(normalized);

  if (isOk) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
        <CheckCircle2 size={12} />
        {value}
      </span>
    );
  }
  if (isNeutral) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
        <AlertCircle size={12} />
        {value}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-skct-crimson">
      <CircleOff size={12} />
      {value || "unavailable"}
    </span>
  );
}

export default function SystemStatus({ status, loading = false, activeJob = null }) {
  const rows = [
    { label: "FastAPI Backend", value: status?.backend || (loading ? "checking" : "offline") },
    { label: "Ollama LLM Service", value: status?.ollama || (loading ? "checking" : "offline") },
    { label: "SQLite Store", value: status?.sqlite || (loading ? "checking" : "unavailable") },
    { label: "FTS5 Search Index", value: status?.fts5 || (loading ? "checking" : "unavailable") },
    { label: "Knowledge Graph", value: status?.knowledge_graph || (loading ? "checking" : "empty") },
    { label: "Vector Store (ChromaDB)", value: status?.chroma || (loading ? "checking" : "not-initialized") },
  ];

  const job = activeJob || status?.active_job;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Server size={15} className="text-skct-primary" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-skct-navy">
            System Health
          </h2>
        </div>
        {status?.ollama_model && (
          <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
            Model: {status.ollama_model}
          </span>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 py-2 text-xs"
          >
            <span className="font-medium text-slate-700">{row.label}</span>
            <StatusBadge value={row.value} />
          </div>
        ))}
      </div>

      {job && (
        <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50/70 p-3 text-xs text-skct-navy">
          <div className="flex items-center gap-2 font-bold">
            {job.status === "running" || job.status === "queued" ? (
              <Loader2 size={13} className="animate-spin text-skct-primary" />
            ) : (
              <CheckCircle2 size={13} className="text-emerald-700" />
            )}
            Ingestion Job #{job.job_id}: {job.step || job.status}
          </div>
          {job.error && (
            <p className="mt-1 text-[11px] text-skct-crimson">{job.error}</p>
          )}
        </div>
      )}
    </section>
  );
}
