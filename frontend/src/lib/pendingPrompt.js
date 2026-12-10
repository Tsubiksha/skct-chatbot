const PENDING_PROMPT_KEY = "skct_pending_question";

export function savePendingQuestion(question) {
  const clean = (question || "").trim();
  if (!clean) return;
  try {
    sessionStorage.setItem(PENDING_PROMPT_KEY, clean);
  } catch {
    // ignore storage errors
  }
}

export function peekPendingQuestion() {
  try {
    return sessionStorage.getItem(PENDING_PROMPT_KEY) || "";
  } catch {
    return "";
  }
}

export function consumePendingQuestion() {
  try {
    const value = sessionStorage.getItem(PENDING_PROMPT_KEY) || "";
    sessionStorage.removeItem(PENDING_PROMPT_KEY);
    return value;
  } catch {
    return "";
  }
}

export function clearPendingQuestion() {
  try {
    sessionStorage.removeItem(PENDING_PROMPT_KEY);
  } catch {
    // ignore
  }
}

