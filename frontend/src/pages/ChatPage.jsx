import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  FileText,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
} from "lucide-react";
import {
  createConversation,
  createGuestSession,
  deleteConversation,
  deleteGuestSession,
  getConversations,
  getGuestMessages,
  getHealth,
  getMessages,
  isAuthenticated,
  logout,
  postGuestMessageStream,
  postMessageStream,
  renameConversation,
} from "../lib/api";
import { consumePendingQuestion } from "../lib/pendingPrompt";
import { useVoiceChat } from "../hooks/useVoiceChat";
import Sidebar from "../components/Sidebar";
import SuggestedQuestions from "../components/SuggestedQuestions";
import ChatMessage from "../components/chat/ChatMessage";
import ChatComposer from "../components/chat/ChatComposer";
import SourcesPanel from "../components/chat/SourcesPanel";
import { ErrorState, LoadingSkeleton } from "../components/common/StateViews";

const genericTitlePattern = /^(new chat|skct guest chat|chat\s+\d+)$/i;
const FEEDBACK_STORAGE_KEY = "skct_message_feedback_v1";
const GUEST_SESSIONS_KEY = "skct_guest_sessions_v1";
const ACTIVE_GUEST_KEY = "skct_active_guest_id_v1";

const QUICK_CATEGORIES = [
  {
    label: "Admissions",
    prompt: "How can I apply for admission to SKCT and what is the TNEA counselling process?",
  },
  {
    label: "Courses",
    prompt: "What undergraduate, postgraduate, and Ph.D. programmes are offered at SKCT?",
  },
  {
    label: "Placements",
    prompt: "Tell me about SKCT placements, training, and recruiting companies.",
  },
  {
    label: "Campus & Hostel",
    prompt: "Does SKCT provide hostel, library, transport, and sports facilities?",
  },
  {
    label: "Contact",
    prompt: "Where is SKCT located and how can I contact the college?",
  },
];

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("skct_user") || "{}");
  } catch {
    return {};
  }
}

function loadFeedbackMap() {
  try {
    return JSON.parse(localStorage.getItem(FEEDBACK_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function loadGuestSessions() {
  try {
    const raw = sessionStorage.getItem(GUEST_SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestSessions(list) {
  try {
    sessionStorage.setItem(GUEST_SESSIONS_KEY, JSON.stringify(list.slice(0, 25)));
  } catch {
    // ignore storage limits
  }
}

function generateChatTitle(message = "") {
  const text = message.toLowerCase();
  const normalized = message
    .replace(/[?!.]+$/g, "")
    .replace(
      /\b(please|tell me about|what is|what are|where is|who is|give me|show me|details of|information about)\b/gi,
      ""
    )
    .replace(/\b(of|the|a|an|about|for|in|on)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (/\b(location|located|address|where|contact)\b/.test(text)) return "Campus Contact";
  if (/\b(tnea|admission|admissions|counselling|counseling|cutoff|fees)\b/.test(text))
    return "SKCT Admissions";
  if (/\b(placement|placements|recruiter|salary|package|company|companies)\b/.test(text))
    return "Placements & Recruiters";
  if (/\b(cse|computer science)\b/.test(text)) return "CSE Department";
  if (/\b(ece|electronics)\b/.test(text)) return "ECE Department";
  if (/\b(eee|electrical)\b/.test(text)) return "EEE Department";
  if (/\b(aids|ai & ds|artificial intelligence|data science)\b/.test(text))
    return "AI & DS Department";
  if (/\b(hostel|library|sports|facility|facilities|campus|transport)\b/.test(text))
    return "Campus Facilities";
  if (/\b(principal|hod|faculty|staff|professor)\b/.test(text)) return "Faculty & Leadership";
  if (/\b(research|patent|ipr|funded)\b/.test(text)) return "Research & Innovation";

  const words = normalized.split(" ").filter(Boolean).slice(0, 4);
  if (!words.length) return "SKCT Inquiry";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export default function ChatPage() {
  const [signedIn, setSignedIn] = useState(() => isAuthenticated());
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [conversationsError, setConversationsError] = useState("");
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sourcesPanelOpen, setSourcesPanelOpen] = useState(true);
  const [mobileSourcesOpen, setMobileSourcesOpen] = useState(false);

  const [streamingContent, setStreamingContent] = useState("");
  const [streamingSources, setStreamingSources] = useState([]);
  const [inspectedMessageId, setInspectedMessageId] = useState(null);
  const [generatedTitles, setGeneratedTitles] = useState({});
  const [feedbackMap, setFeedbackMap] = useState(() => loadFeedbackMap());
  const [backendOnline, setBackendOnline] = useState(true);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const lastLoadedConvIdRef = useRef(null);
  const pendingConsumedRef = useRef(false);

  const user = useMemo(() => (signedIn ? getStoredUser() : {}), [signedIn]);

  const voice = useVoiceChat({
    onTranscript: (text) => {
      setInputText(text);
    },
  });

  const scrollToBottom = useCallback((behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 180);
  };

  useEffect(() => {
    if (messages.length > 0 || streamingContent || loading) {
      scrollToBottom("smooth");
    }
  }, [messages, streamingContent, loading, scrollToBottom]);

  const checkHealth = useCallback(async () => {
    try {
      await getHealth();
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, []);

  const hydrateAccountTitles = useCallback(async (items) => {
    const genericItems = items.filter((conv) => genericTitlePattern.test(conv.title || ""));
    if (!genericItems.length) return;

    const entries = await Promise.all(
      genericItems.map(async (conv) => {
        try {
          const convMessages = await getMessages(conv.id);
          const firstUser = convMessages.find((m) => m.role === "user")?.content;
          return firstUser ? [conv.id, generateChatTitle(firstUser)] : null;
        } catch {
          return null;
        }
      })
    );

    setGeneratedTitles((prev) => ({
      ...prev,
      ...Object.fromEntries(entries.filter(Boolean)),
    }));
  }, []);

  const initGuestMode = useCallback((selectExisting = true) => {
    const stored = loadGuestSessions();
    setConversations(stored);
    if (selectExisting && stored.length > 0) {
      const rememberedId = sessionStorage.getItem(ACTIVE_GUEST_KEY);
      const valid = stored.find((s) => s.id === rememberedId) || stored[0];
      setActiveConvId(valid.id);
    } else {
      setActiveConvId(null);
    }
  }, []);

  const loadAccountConversations = useCallback(
    async ({ selectLatest = true } = {}) => {
      setConversationsError("");
      try {
        const data = await getConversations();
        setConversations(data);
        hydrateAccountTitles(data);
        if (selectLatest && data.length > 0 && !activeConvId) {
          setActiveConvId(data[0].id);
        }
      } catch (err) {
        if (err.status === 401) {
          // Session expired — fall back cleanly to guest mode without exposing account data
          setSignedIn(false);
          initGuestMode(true);
          return;
        }
        setConversationsError(err.message || "Could not load conversation history.");
      }
    },
    [activeConvId, hydrateAccountTitles, initGuestMode]
  );

  const loadMessagesForConversation = useCallback(
    async (convId) => {
      setMessagesLoading(true);
      try {
        if (signedIn) {
          const data = await getMessages(convId);
          setMessages(data);
        } else {
          const guestList = loadGuestSessions();
          const session = guestList.find((s) => s.id === convId);
          if (!session) {
            setMessages([]);
            return;
          }
          const data = await getGuestMessages(session.id, session.guest_secret);
          setMessages(data);
        }
        setInspectedMessageId(null);
      } catch (err) {
        if (!signedIn && (err.status === 404 || err.status === 403 || err.status === 401)) {
          // Stale guest session — drop it cleanly from sessionStorage
          const remaining = loadGuestSessions().filter((s) => s.id !== convId);
          saveGuestSessions(remaining);
          setConversations(remaining);
          setActiveConvId(remaining[0]?.id || null);
          setMessages([]);
        }
      } finally {
        setMessagesLoading(false);
      }
    },
    [signedIn]
  );

  useEffect(() => {
    checkHealth();
    const pending = consumePendingQuestion();
    const hasPending = Boolean(pending && !pendingConsumedRef.current);

    if (signedIn) {
      loadAccountConversations({ selectLatest: !hasPending });
    } else {
      initGuestMode(!hasPending);
    }

    if (hasPending) {
      pendingConsumedRef.current = true;
      setTimeout(() => {
        sendQuestion(pending, null);
      }, 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeConvId) {
      setMessages([]);
      lastLoadedConvIdRef.current = null;
      return;
    }
    if (!signedIn) {
      try {
        sessionStorage.setItem(ACTIVE_GUEST_KEY, String(activeConvId));
      } catch {
        // ignore
      }
    }
    if (lastLoadedConvIdRef.current !== activeConvId) {
      lastLoadedConvIdRef.current = activeConvId;
      loadMessagesForConversation(activeConvId);
    }
  }, [activeConvId, loadMessagesForConversation, signedIn]);

  const sendQuestion = useCallback(
    async (questionRaw, overrideConvId = activeConvId) => {
      const query = (questionRaw || "").trim();
      if (!query || loading) return;

      if (voice.isListening) voice.stopListening();
      voice.stopSpeaking();

      const tempUserMsg = {
        id: `temp-user-${Date.now()}`,
        role: "user",
        content: query,
      };
      setInputText("");
      setMessages((prev) => [...prev, tempUserMsg]);
      setStreamingContent("");
      setStreamingSources([]);
      setInspectedMessageId(null);
      setLoading(true);

      let convId = overrideConvId;
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        let response;

        if (signedIn) {
          if (!convId) {
            const title = generateChatTitle(query);
            const newChat = await createConversation(title);
            setConversations((prev) => [newChat, ...prev]);
            setActiveConvId(newChat.id);
            lastLoadedConvIdRef.current = newChat.id;
            convId = newChat.id;
          }
          response = await postMessageStream(convId, query, {
            signal: controller.signal,
          });
        } else {
          let guestList = loadGuestSessions();
          let session = guestList.find((s) => s.id === convId);
          if (!session) {
            const title = generateChatTitle(query);
            const created = await createGuestSession(title);
            session = {
              id: created.session_id,
              guest_secret: created.guest_secret,
              title: created.title || title,
              created_at: created.created_at,
            };
            guestList = [session, ...guestList];
            saveGuestSessions(guestList);
            setConversations(guestList);
            setActiveConvId(session.id);
            lastLoadedConvIdRef.current = session.id;
            convId = session.id;
          }
          response = await postGuestMessageStream(
            session.id,
            session.guest_secret,
            query,
            { signal: controller.signal }
          );
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data: ")) continue;
            const rawData = trimmed.slice(6);
            if (rawData === "[DONE]") continue;

            try {
              const parsed = JSON.parse(rawData);
              if (parsed.type === "token" && parsed.text) {
                setStreamingContent((prev) => prev + parsed.text);
              }
              if (parsed.type === "citations") {
                setStreamingSources(parsed.citations || []);
              }
            } catch {
              // ignore malformed partial chunk
            }
          }
        }

        setBackendOnline(true);
        await loadMessagesForConversation(convId);
      } catch (err) {
        if (err?.name === "AbortError") {
          setMessages((prev) => [
            ...prev,
            {
              id: `stopped-${Date.now()}`,
              role: "assistant",
              content:
                streamingContent ||
                "Response generation was stopped. You can ask another question anytime.",
              sources: streamingSources,
            },
          ]);
        } else {
          setInputText(query);
          if (err.status === 0) setBackendOnline(false);
          setMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: "assistant",
              isError: true,
              retryPrompt: query,
              content:
                err.message ||
                "Unable to get an answer right now. Please try again shortly.",
            },
          ]);
        }
      } finally {
        abortControllerRef.current = null;
        setLoading(false);
        setStreamingContent("");
        setStreamingSources([]);
      }
    },
    [
      activeConvId,
      loadMessagesForConversation,
      loading,
      signedIn,
      streamingContent,
      streamingSources,
      voice,
    ]
  );

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
  };

  const handleNewChat = () => {
    if (loading) handleStopGeneration();
    voice.stopSpeaking();
    setActiveConvId(null);
    setMessages([]);
    lastLoadedConvIdRef.current = null;
    if (!signedIn) {
      try {
        sessionStorage.removeItem(ACTIVE_GUEST_KEY);
      } catch {
        // ignore
      }
    }
    setSidebarOpen(false);
    setInputText("");
    setStreamingContent("");
    setStreamingSources([]);
    setInspectedMessageId(null);
  };

  const handleSelectConversation = (convId) => {
    if (loading) handleStopGeneration();
    voice.stopSpeaking();
    setActiveConvId(convId);
    setSidebarOpen(false);
  };

  const handleRenameConversation = async (convId, newTitle) => {
    if (signedIn) {
      try {
        const updated = await renameConversation(convId, newTitle);
        setConversations((prev) =>
          prev.map((c) => (c.id === convId ? { ...c, title: updated.title || newTitle } : c))
        );
      } catch (err) {
        console.error("Rename failed:", err);
      }
    } else {
      const updated = loadGuestSessions().map((s) =>
        s.id === convId ? { ...s, title: newTitle } : s
      );
      saveGuestSessions(updated);
      setConversations(updated);
    }
    setGeneratedTitles((prev) => {
      const copy = { ...prev };
      delete copy[convId];
      return copy;
    });
  };

  const handleDeleteConversation = async (convId) => {
    if (signedIn) {
      try {
        await deleteConversation(convId);
        const remaining = conversations.filter((c) => c.id !== convId);
        setConversations(remaining);
        if (activeConvId === convId) {
          setActiveConvId(remaining[0]?.id || null);
        }
      } catch (err) {
        console.error("Delete failed:", err);
      }
    } else {
      const guestList = loadGuestSessions();
      const target = guestList.find((s) => s.id === convId);
      if (target) {
        deleteGuestSession(target.id, target.guest_secret).catch(() => {});
      }
      const remaining = guestList.filter((s) => s.id !== convId);
      saveGuestSessions(remaining);
      setConversations(remaining);
      if (activeConvId === convId) {
        setActiveConvId(remaining[0]?.id || null);
      }
    }
  };

  const handleFeedback = (msgKey, value) => {
    setFeedbackMap((prev) => {
      const next = {
        ...prev,
        [msgKey]: prev[msgKey] === value ? null : value,
      };
      try {
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleRegenerate = (assistantIdx) => {
    for (let i = assistantIdx - 1; i >= 0; i -= 1) {
      if (messages[i]?.role === "user") {
        sendQuestion(messages[i].content, activeConvId);
        return;
      }
    }
  };

  const handleLogout = () => {
    voice.stopSpeaking();
    logout();
    setSignedIn(false);
    setMessages([]);
    lastLoadedConvIdRef.current = null;
    initGuestMode(true);
  };

  const activeSources = useMemo(() => {
    if (streamingSources.length) return streamingSources;
    if (inspectedMessageId) {
      const found = messages.find((m) => m.id === inspectedMessageId);
      if (found) return found.sources || [];
    }
    const latestAssistant = [...messages]
      .reverse()
      .find((m) => m.role === "assistant" && !m.isError);
    return latestAssistant?.sources || [];
  }, [inspectedMessageId, messages, streamingSources]);

  const activeConversation = conversations.find((c) => c.id === activeConvId);
  const headerTitle = activeConversation
    ? generatedTitles[activeConversation.id] || activeConversation.title
    : "SKCT AI Assistant";

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-skct-surface text-slate-900">
      {/* LEFT SIDEBAR — Desktop */}
      <aside
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 lg:block ${
          sidebarCollapsed ? "w-0 overflow-hidden border-r-0" : "w-72"
        }`}
      >
        <Sidebar
          conversations={conversations}
          activeConvId={activeConvId}
          generatedTitles={generatedTitles}
          isGuest={!signedIn}
          user={user}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onRenameConversation={handleRenameConversation}
          onDeleteConversation={handleDeleteConversation}
          onLogout={handleLogout}
        />
      </aside>

      {/* LEFT SIDEBAR — Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-skct-navy/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            <Sidebar
              conversations={conversations}
              activeConvId={activeConvId}
              generatedTitles={generatedTitles}
              isGuest={!signedIn}
              user={user}
              onSelectConversation={handleSelectConversation}
              onNewChat={handleNewChat}
              onRenameConversation={handleRenameConversation}
              onDeleteConversation={handleDeleteConversation}
              onLogout={handleLogout}
              onCloseMobile={() => setSidebarOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* CENTRE CHAT WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open conversation sidebar"
            >
              <Menu size={18} />
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="hidden h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:grid"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold text-skct-navy">
                  {headerTitle}
                </h1>
                <span
                  className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold sm:inline-flex ${
                    backendOnline
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      backendOnline ? "bg-emerald-600" : "bg-amber-600"
                    }`}
                  />
                  {backendOnline ? "Online" : "Reconnecting"}
                </span>
              </div>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                Sri Krishna College of Technology &middot; Public Campus Assistant
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-skct-navy transition hover:bg-slate-100 sm:hidden"
            >
              <Plus size={14} />
              New
            </button>

            {/* Mobile Sources Toggle */}
            <button
              type="button"
              onClick={() => setMobileSourcesOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-skct-navy hover:bg-slate-100 xl:hidden"
              aria-label="Open supporting sources"
            >
              <FileText size={14} className="text-skct-primary" />
              <span className="hidden sm:inline">Sources</span>
              {activeSources.length > 0 && (
                <span className="rounded-full bg-skct-primary px-1.5 py-0.2 text-[10px] font-bold text-white">
                  {activeSources.length}
                </span>
              )}
            </button>

            {/* Desktop Sources Toggle */}
            <button
              type="button"
              onClick={() => setSourcesPanelOpen((v) => !v)}
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-skct-navy transition hover:bg-slate-100 xl:inline-flex"
              aria-label={sourcesPanelOpen ? "Hide sources panel" : "Show sources panel"}
            >
              {sourcesPanelOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
              Sources
              {activeSources.length > 0 && (
                <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-skct-primary">
                  {activeSources.length}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Category Quick Actions Bar */}
        <div className="shrink-0 border-b border-slate-200/80 bg-white/80 px-3 py-2 sm:px-6">
          <div className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Topics:
            </span>
            {QUICK_CATEGORIES.map((item) => (
              <button
                key={item.label}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(item.prompt, activeConvId)}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-skct-navy transition hover:border-skct-primary/50 hover:bg-blue-50/70 hover:text-skct-primary disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Message Stream */}
        <div className="relative flex-1 overflow-hidden">
          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="h-full overflow-y-auto px-3 py-6 sm:px-6"
          >
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
              {conversationsError && (
                <ErrorState
                  title="Could not load saved chats"
                  message={conversationsError}
                  onRetry={() => loadAccountConversations({ selectLatest: true })}
                />
              )}

              {messagesLoading ? (
                <div className="space-y-4 py-6">
                  <LoadingSkeleton
                    lines={3}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  />
                  <LoadingSkeleton
                    lines={4}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  />
                </div>
              ) : messages.length === 0 && !streamingContent && !loading ? (
                <SuggestedQuestions
                  onSelect={(q) => sendQuestion(q, activeConvId)}
                />
              ) : (
                messages.map((msg, idx) => {
                  const msgKey = String(msg.id || `${activeConvId}-${idx}`);
                  return (
                    <ChatMessage
                      key={msgKey}
                      message={msg}
                      feedback={feedbackMap[msgKey]}
                      onFeedback={(val) => handleFeedback(msgKey, val)}
                      onRegenerate={
                        msg.role === "assistant" && !msg.isError
                          ? () => handleRegenerate(idx)
                          : undefined
                      }
                      onRetry={
                        msg.isError && msg.retryPrompt
                          ? () => sendQuestion(msg.retryPrompt, activeConvId)
                          : undefined
                      }
                      onInspectSources={(selectedMsg) => {
                        setInspectedMessageId(selectedMsg.id || null);
                        if (window.innerWidth >= 1280) {
                          setSourcesPanelOpen(true);
                        } else {
                          setMobileSourcesOpen(true);
                        }
                      }}
                      ttsSupported={voice.ttsSupported}
                      isSpeaking={voice.speakingMessageId === msgKey}
                      onToggleSpeak={() => voice.speakText(msgKey, msg.content)}
                    />
                  );
                })
              )}

              {streamingContent && (
                <ChatMessage
                  message={{
                    id: "streaming",
                    role: "assistant",
                    content: streamingContent,
                    sources: streamingSources,
                  }}
                  isStreaming
                />
              )}

              {loading && !streamingContent && (
                <div className="flex items-start gap-3 animate-[fadeIn_160ms_ease-out]">
                  <div className="mt-0.5 hidden h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-sm sm:grid">
                    <img
                      src="/skct/skct-emblem.png"
                      alt="SKCT AI"
                      className="h-full w-full rounded-full object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 shadow-card">
                    <span>Finding relevant college information</span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-skct-primary" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-skct-primary [animation-delay:120ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-skct-primary [animation-delay:240ms]" />
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} className="h-2" />
            </div>
          </div>

          {/* Scroll to Bottom Button */}
          {showScrollBottom && (
            <button
              type="button"
              onClick={() => scrollToBottom("smooth")}
              aria-label="Scroll to latest message"
              className="absolute bottom-4 right-5 z-20 grid h-9 w-9 place-items-center rounded-full border border-slate-300 bg-white text-skct-navy shadow-elevated transition hover:bg-slate-50"
            >
              <ArrowDown size={16} />
            </button>
          )}
        </div>

        {/* Sticky Chat Composer */}
        <ChatComposer
          value={inputText}
          onChange={setInputText}
          onSubmit={() => sendQuestion(inputText, activeConvId)}
          onStop={handleStopGeneration}
          loading={loading}
          sttSupported={voice.sttSupported}
          isListening={voice.isListening}
          onToggleListening={voice.startListening}
          voiceError={voice.voiceError}
          onClearVoiceError={voice.clearVoiceError}
        />
      </div>

      {/* RIGHT PANEL — Desktop Supporting Sources */}
      {sourcesPanelOpen && (
        <aside className="hidden w-80 shrink-0 border-l border-slate-200 bg-white xl:block">
          <SourcesPanel
            sources={activeSources}
            onClose={() => setSourcesPanelOpen(false)}
          />
        </aside>
      )}

      {/* RIGHT PANEL — Mobile Drawer */}
      {mobileSourcesOpen && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-skct-navy/40 backdrop-blur-xs"
            onClick={() => setMobileSourcesOpen(false)}
          />
          <aside className="relative z-10 h-full w-80 max-w-[90vw] border-l border-slate-200 bg-white shadow-xl">
            <SourcesPanel
              sources={activeSources}
              onClose={() => setMobileSourcesOpen(false)}
            />
          </aside>
        </div>
      )}
    </div>
  );
}
