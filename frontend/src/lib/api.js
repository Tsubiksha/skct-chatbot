export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(path, options = {}) {
  const { authType = "user", headers: customHeaders, ...fetchOptions } = options;
  const token =
    authType === "admin"
      ? localStorage.getItem("skct_admin_token")
      : authType === "none"
      ? null
      : localStorage.getItem("skct_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(customHeaders || {}),
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      mode: "cors",
      ...fetchOptions,
      headers,
    });
  } catch (networkErr) {
    if (networkErr?.name === "AbortError") {
      throw networkErr;
    }
    throw new ApiError(
      "Unable to reach the SKCT AI server right now. Please try again in a moment.",
      0
    );
  }

  if (!response.ok) {
    if (response.status === 401 && authType === "user") {
      localStorage.removeItem("skct_token");
      localStorage.removeItem("skct_user");
    }
    if ((response.status === 401 || response.status === 403) && authType === "admin") {
      localStorage.removeItem("skct_admin_token");
      localStorage.removeItem("skct_admin_user");
      if (
        typeof window !== "undefined" &&
        !window.location.pathname.includes("/admin/login")
      ) {
        window.location.href = "/admin/login?expired=1";
      }
    }

    let errMsg = response.statusText;
    try {
      const errorJson = await response.json();
      errMsg = errorJson.detail || errorJson.message || errMsg;
    } catch {
      // ignore non-JSON errors
    }
    throw new ApiError(errMsg || "Request failed", response.status);
  }

  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    return response;
  }

  return response.json();
}

function unwrapData(payload) {
  if (payload && typeof payload === "object" && "data" in payload) {
    return payload.data ?? payload;
  }
  return payload;
}

// --- Optional Account Auth API ---
export async function login(email, password) {
  const res = await request("/api/auth/login", {
    method: "POST",
    authType: "none",
    body: JSON.stringify({ email, password }),
  });
  if (res.access_token) {
    localStorage.setItem("skct_token", res.access_token);
    localStorage.setItem("skct_user", JSON.stringify(res.user));
  }
  return res;
}

export async function signup(username, email, password) {
  const res = await request("/api/auth/signup", {
    method: "POST",
    authType: "none",
    body: JSON.stringify({ username, email, password }),
  });
  if (res.access_token) {
    localStorage.setItem("skct_token", res.access_token);
    localStorage.setItem("skct_user", JSON.stringify(res.user));
  }
  return res;
}

export async function getMe() {
  return request("/api/auth/me");
}

export function logout() {
  localStorage.removeItem("skct_token");
  localStorage.removeItem("skct_user");
}

export function isAuthenticated() {
  return Boolean(localStorage.getItem("skct_token"));
}

// --- Administrator Auth API ---
export function getAdminStatus() {
  return request("/api/auth/admin/status", { authType: "none" });
}

export async function adminLogin(email, password) {
  const res = await request("/api/auth/admin/login", {
    method: "POST",
    authType: "none",
    body: JSON.stringify({ email, password }),
  });
  if (res.access_token) {
    localStorage.setItem("skct_admin_token", res.access_token);
    localStorage.setItem("skct_admin_user", JSON.stringify(res.user));
  }
  return res;
}

export async function adminSetup(username, email, password) {
  const res = await request("/api/auth/admin/setup", {
    method: "POST",
    authType: "none",
    body: JSON.stringify({ username, email, password }),
  });
  if (res.access_token) {
    localStorage.setItem("skct_admin_token", res.access_token);
    localStorage.setItem("skct_admin_user", JSON.stringify(res.user));
  }
  return res;
}

export function getAdminMe() {
  return request("/api/auth/admin/me", { authType: "admin" });
}

export function adminLogout() {
  localStorage.removeItem("skct_admin_token");
  localStorage.removeItem("skct_admin_user");
}

export function isAdminAuthenticated() {
  const token = localStorage.getItem("skct_admin_token");
  if (!token) return false;
  try {
    const user = JSON.parse(localStorage.getItem("skct_admin_user") || "{}");
    return user.role === "admin";
  } catch {
    return false;
  }
}

// --- Public Anonymous Guest Session Chat API ---
export function createGuestSession(title = "SKCT Guest Chat") {
  return request("/api/chat/guest/session", {
    method: "POST",
    authType: "none",
    body: JSON.stringify({ title }),
  });
}

export function getGuestMessages(sessionId, guestSecret) {
  return request(`/api/chat/guest/sessions/${encodeURIComponent(sessionId)}/messages`, {
    authType: "none",
    headers: { "X-Guest-Secret": guestSecret },
  });
}

export function deleteGuestSession(sessionId, guestSecret) {
  return request(`/api/chat/guest/sessions/${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
    authType: "none",
    headers: { "X-Guest-Secret": guestSecret },
  });
}

export function postGuestMessageStream(sessionId, guestSecret, content, options = {}) {
  return request(`/api/chat/guest/sessions/${encodeURIComponent(sessionId)}/messages`, {
    method: "POST",
    authType: "none",
    headers: { "X-Guest-Secret": guestSecret },
    body: JSON.stringify({ content }),
    signal: options.signal,
  });
}

// --- Authenticated Account Chat API (Optional Permanent History) ---
export function getConversations() {
  return request("/api/chat/conversations");
}

export function createConversation(title = "New Chat") {
  return request("/api/chat/conversations", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
}

export function renameConversation(convId, title) {
  return request(`/api/chat/conversations/${convId}`, {
    method: "PATCH",
    body: JSON.stringify({ title }),
  });
}

export function deleteConversation(convId) {
  return request(`/api/chat/conversations/${convId}`, {
    method: "DELETE",
  });
}

export function getMessages(convId) {
  return request(`/api/chat/conversations/${convId}/messages`);
}

export function postMessageStream(convId, content, options = {}) {
  return request(`/api/chat/conversations/${convId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
    signal: options.signal,
  });
}

// --- Public Health Check ---
export function getHealth() {
  return request("/health", { authType: "none" });
}

// --- Admin GraphRAG API ---
export async function getGraphStats() {
  const res = await request("/api/graph-rag/stats", { authType: "admin" });
  return unwrapData(res);
}

export async function getSystemStatus() {
  const res = await request("/api/graph-rag/system-status", { authType: "admin" });
  return unwrapData(res);
}

export async function getFullGraph(limitEntities = 150, limitEdges = 250) {
  const res = await request(
    `/api/graph-rag/graph?limit_entities=${limitEntities}&limit_edges=${limitEdges}`,
    { authType: "admin" }
  );
  return unwrapData(res);
}
