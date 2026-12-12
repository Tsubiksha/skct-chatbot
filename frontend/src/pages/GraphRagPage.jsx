import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  GitBranch,
  Globe,
  Loader2,
  LogOut,
  MessageSquare,
  Network,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { adminLogout, isAdminAuthenticated } from "../lib/api";
import {
  buildGraph,
  getIngestionLogs,
  getJobStatus,
  getStats,
  getSystemStatus,
  initDatabase,
  reindex,
  scrapeWebsite,
} from "../lib/graphRagApi";
import BrandLogo from "../components/common/BrandLogo";
import GraphStats from "../components/GraphStats";
import SystemStatus from "../components/SystemStatus";
import ChatInterface from "../components/chat/ChatInterface";
import { ErrorState } from "../components/common/StateViews";

export default function GraphRagPage() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [metaError, setMetaError] = useState("");

  const [activeJobId, setActiveJobId] = useState(null);
  const [activeJob, setActiveJob] = useState(null);
  const [actionMessage, setActionMessage] = useState("");
  const [runningAction, setRunningAction] = useState("");
  const [confirmReindex, setConfirmReindex] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoadingMeta(true);
    setMetaError("");
    try {
      const [statsData, statusData, logsData] = await Promise.all([
        getStats(),
        getSystemStatus(),
        getIngestionLogs(10),
      ]);
      setStats(statsData);
      setStatus(statusData);
      setLogs(logsData?.logs || []);
      if (statusData?.active_job?.job_id) {
        setActiveJobId(statusData.active_job.job_id);
        setActiveJob(statusData.active_job);
      }
    } catch (err) {
      setMetaError(err.message || "Unable to fetch system telemetry.");
    } finally {
      setLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate("/admin/login", { replace: true });
      return;
    }
    loadDashboard();
  }, [loadDashboard, navigate]);

  useEffect(() => {
    if (!activeJobId) return;
    const interval = setInterval(async () => {
      try {
        const job = await getJobStatus(activeJobId);
        setActiveJob(job);
        if (job.status === "completed" || job.status === "failed") {
          clearInterval(interval);
          setActiveJobId(null);
          loadDashboard();
        }
      } catch {
        clearInterval(interval);
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [activeJobId, loadDashboard]);

  const runAction = async (key, fn, label) => {
    setRunningAction(key);
    setActionMessage("");
    try {
      const res = await fn();
      if (res?.job_id) {
        setActiveJobId(res.job_id);
        setActiveJob({ job_id: res.job_id, status: "queued", step: "queued" });
        setActionMessage(`${label} started (Job #${res.job_id}).`);
      } else {
        setActionMessage(`${label} completed.`);
      }
      await loadDashboard();
    } catch (err) {
      setActionMessage(`${label} failed: ${err.message}`);
    } finally {
      setRunningAction("");
    }
  };

  return (
    <div className="min-h-screen bg-skct-surface text-slate-900">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-skct-navy"
              aria-label="Back to public homepage"
            >
              <ArrowLeft size={17} />
            </Link>
            <BrandLogo
              to="/"
              variant="light"
              compact
              subtitle="Admin · System & GraphRAG Dashboard"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-skct-navy hover:bg-slate-50"
            >
              <RefreshCw size={13} className={loadingMeta ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              to="/admin/graph"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-skct-navy hover:bg-slate-50"
            >
              <Network size={14} className="text-skct-primary" />
              <span className="hidden sm:inline">Knowledge Graph</span>
            </Link>
            <Link
              to="/chat"
              className="inline-flex items-center gap-1.5 rounded-lg bg-skct-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-skct-royal"
            >
              <MessageSquare size={14} />
              <span className="hidden sm:inline">Public Chat</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                adminLogout();
                navigate("/admin/login");
              }}
              aria-label="Sign out admin"
              title="Sign out"
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-skct-crimson"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-skct-primary">
                Protected Administrator Console
              </span>
              <h1 className="mt-1.5 text-xl font-bold text-skct-navy sm:text-2xl">
                GraphRAG System Status &amp; Knowledge Base
              </h1>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Real-time service diagnostics, indexed knowledge counts, and ingestion
                controls isolated from the public student assistant.
              </p>
            </div>
            {status?.db_path && (
              <div className="rounded-lg border border-slate-200 bg-skct-surface px-3 py-1.5 text-[11px] font-mono text-slate-600">
                DB: {status.db_path}
              </div>
            )}
          </div>
        </section>

        {metaError && (
          <ErrorState
            title="System telemetry unavailable"
            message={metaError}
            onRetry={loadDashboard}
          />
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <SystemStatus status={status} loading={loadingMeta} activeJob={activeJob} />
          <GraphStats stats={stats} loading={loadingMeta} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex items-start gap-2.5 border-b border-slate-100 pb-3">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-skct-crimson" />
              <div>
                <h2 className="text-sm font-bold text-skct-navy">
                  Administrative Indexing Controls
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Initialize schema, scrape{" "}
                  <code className="rounded bg-slate-100 px-1">skct.edu.in</code>, and
                  extract entities and relationships.
                </p>
              </div>
            </div>

            {actionMessage && (
              <div
                role="status"
                className="mt-3 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs font-medium text-skct-navy"
              >
                {actionMessage}
              </div>
            )}

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={Boolean(runningAction)}
                onClick={() => runAction("init", initDatabase, "Database initialization")}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-skct-surface px-4 py-3 text-left text-xs font-bold text-skct-navy transition hover:border-skct-primary/50 hover:bg-blue-50/40 disabled:opacity-50"
              >
                {runningAction === "init" ? (
                  <Loader2 size={16} className="animate-spin text-skct-primary" />
                ) : (
                  <Database size={16} className="text-skct-primary" />
                )}
                <div>
                  <div>Initialize Database</div>
                  <div className="font-normal text-slate-500">Ensure SQLite &amp; FTS5 schema</div>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(runningAction)}
                onClick={() =>
                  runAction(
                    "scrape",
                    () => scrapeWebsite({ forceReindex: false, maxPages: 60, maxDepth: 3 }),
                    "Website scrape"
                  )
                }
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-skct-surface px-4 py-3 text-left text-xs font-bold text-skct-navy transition hover:border-skct-primary/50 hover:bg-blue-50/40 disabled:opacity-50"
              >
                {runningAction === "scrape" ? (
                  <Loader2 size={16} className="animate-spin text-skct-primary" />
                ) : (
                  <Globe size={16} className="text-skct-primary" />
                )}
                <div>
                  <div>Scrape skct.edu.in</div>
                  <div className="font-normal text-slate-500">Fetch &amp; chunk college pages</div>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(runningAction)}
                onClick={() => runAction("build", buildGraph, "Knowledge graph extraction")}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-skct-surface px-4 py-3 text-left text-xs font-bold text-skct-navy transition hover:border-skct-primary/50 hover:bg-blue-50/40 disabled:opacity-50"
              >
                {runningAction === "build" ? (
                  <Loader2 size={16} className="animate-spin text-skct-primary" />
                ) : (
                  <GitBranch size={16} className="text-skct-primary" />
                )}
                <div>
                  <div>Build Knowledge Graph</div>
                  <div className="font-normal text-slate-500">Extract entities &amp; relations</div>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(runningAction)}
                onClick={() => setConfirmReindex(true)}
                className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/50 px-4 py-3 text-left text-xs font-bold text-skct-crimson transition hover:bg-red-50 disabled:opacity-50"
              >
                <RefreshCw size={16} />
                <div>
                  <div>Full Reindex</div>
                  <div className="font-normal text-red-700/80">Clears &amp; rebuilds all chunks</div>
                </div>
              </button>
            </div>

            {confirmReindex && (
              <div className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-950">
                <div className="flex items-start gap-2 font-bold">
                  <AlertTriangle size={15} className="mt-0.5 shrink-0 text-skct-crimson" />
                  <span>Confirm full reindex?</span>
                </div>
                <p className="mt-1 text-[11px] text-red-800">
                  This clears existing scraped chunks and graph records before
                  re-scraping skct.edu.in.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmReindex(false);
                      runAction("reindex", () => reindex(true), "Full reindex");
                    }}
                    className="rounded-lg bg-skct-crimson px-3 py-1.5 text-[11px] font-bold text-white hover:bg-skct-crimson-dark"
                  >
                    Yes, Reindex
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReindex(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <h2 className="mb-3 text-sm font-bold text-skct-navy">
              Recent Ingestion Activity
            </h2>
            {logs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-skct-surface/50 p-5 text-center text-xs text-slate-500">
                No ingestion logs recorded yet.
              </div>
            ) : (
              <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                {logs.map((log, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200 bg-skct-surface/60 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-skct-navy">
                        {log.source_name || log.source_type || "Ingestion"}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 ring-1 ring-slate-200">
                        {log.status}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{log.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
          <div className="border-b border-slate-200 px-5 py-3.5">
            <h2 className="text-sm font-bold text-skct-navy">
              Direct GraphRAG Diagnostic Console
            </h2>
            <p className="text-xs text-slate-500">
              Admin-only streaming retrieval test against{" "}
              <code className="rounded bg-slate-100 px-1">/api/graph-rag/chat/stream</code>.
            </p>
          </div>
          <div className="h-[460px]">
            <ChatInterface />
          </div>
        </section>
      </main>
    </div>
  );
}
