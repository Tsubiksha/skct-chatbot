// Admin Graph RAG API — all calls go to /api/graph-rag/* with admin JWT

const BASE =
  (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000") + "/api/graph-rag";

async function req(path, options = {}) {
  const token = localStorage.getItem("skct_admin_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${BASE}${path}`, { mode: "cors", ...options, headers });
  } catch (err) {
    if (err?.name === "AbortError") throw err;
    throw new Error("Unable to reach the backend service. Please verify it is running.");
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem("skct_admin_token");
      localStorage.removeItem("skct_admin_user");
      if (!window.location.pathname.includes("/admin/login")) {
        window.location.href = "/admin/login?expired=1";
      }
    }
    let msg = res.statusText;
    try {
      const j = await res.json();
      msg = j.detail || j.message || msg;
    } catch {
      // ignore
    }
    throw new Error(msg || "Request failed");
  }
  return res.json();
}

function unwrap(promise) {
  return promise.then((res) => {
    if (res && typeof res === "object" && "data" in res) return res.data ?? res;
    return res;
  });
}

export const getStats = () => unwrap(req("/stats"));
export const getSystemStatus = () => unwrap(req("/system-status"));
export const getFullGraph = (limitEntities = 150, limitEdges = 250) =>
  unwrap(req(`/graph?limit_entities=${limitEntities}&limit_edges=${limitEdges}`));
export const getJobStatus = (jobId) => unwrap(req(`/job/${encodeURIComponent(jobId)}`));
export const getIngestionLogs = (limit = 15) => unwrap(req(`/logs?limit=${limit}`));
export const initDatabase = () => unwrap(req("/init", { method: "POST" }));
export const scrapeWebsite = (opts = {}) =>
  unwrap(
    req("/scrape-website", {
      method: "POST",
      body: JSON.stringify({
        force_reindex: opts.forceReindex ?? false,
        max_pages: opts.maxPages ?? null,
        max_depth: opts.maxDepth ?? null,
      }),
    })
  );
export const buildGraph = () => unwrap(req("/build-graph", { method: "POST" }));
export const reindex = (clearData = true) =>
  unwrap(req("/reindex", { method: "POST", body: JSON.stringify({ clear_data: clearData }) }));
export const sendChat = (message, sessionId = null) =>
  unwrap(
    req("/chat", {
      method: "POST",
      body: JSON.stringify({ message, session_id: sessionId }),
    })
  );
