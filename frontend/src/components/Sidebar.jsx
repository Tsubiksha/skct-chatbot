import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Home,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  X,
} from "lucide-react";
import BrandLogo from "./common/BrandLogo";

function getInitials(name = "", email = "") {
  const source = name || email || "Guest";
  const words = source.replace(/@.*/, "").split(/[.\s_-]+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "GU";
}

function getDateBucket(isoString) {
  if (!isoString) return "Today";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Earlier";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.round((startOfToday - startOfItem) / 86400000);

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 7) return "Previous 7 Days";
  return "Earlier";
}

const BUCKET_ORDER = ["Today", "Yesterday", "Previous 7 Days", "Earlier"];

export default function Sidebar({
  conversations = [],
  activeConvId,
  generatedTitles = {},
  isGuest = true,
  user = {},
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  onLogout,
  onCloseMobile,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const userName = isGuest ? "Guest Visitor" : user.username || user.name || "SKCT User";
  const userEmail = isGuest ? "Session-only private chat" : user.email || "Signed in";
  const initials = getInitials(userName, userEmail);

  const groupedConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = conversations.filter((conv) => {
      const displayTitle = (generatedTitles[conv.id] || conv.title || "").toLowerCase();
      return !q || displayTitle.includes(q);
    });

    const buckets = {
      Today: [],
      Yesterday: [],
      "Previous 7 Days": [],
      Earlier: [],
    };
    filtered.forEach((conv) => {
      const bucket = getDateBucket(conv.created_at);
      buckets[bucket].push(conv);
    });
    return buckets;
  }, [conversations, generatedTitles, searchQuery]);

  const startRename = (conv, e) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
    setEditingId(conv.id);
    setEditingTitle(generatedTitles[conv.id] || conv.title || "");
  };

  const commitRename = async (convId) => {
    const trimmed = editingTitle.trim();
    if (trimmed && onRenameConversation) {
      await onRenameConversation(convId, trimmed);
    }
    setEditingId(null);
    setEditingTitle("");
  };

  return (
    <div className="flex h-full flex-col bg-white text-slate-800">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <BrandLogo to="/" variant="light" compact />
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Primary Action + Search */}
      <div className="space-y-2.5 border-b border-slate-100 p-3">
        <button
          type="button"
          onClick={onNewChat}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-skct-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-skct-royal"
        >
          <Plus size={16} />
          New Chat
        </button>

        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your chats..."
            aria-label="Search conversations"
            className="h-9 w-full rounded-lg border border-slate-200 bg-skct-surface pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-skct-primary focus:bg-white"
          />
        </div>
      </div>

      {/* Simple Home Shortcut */}
      <div className="border-b border-slate-100 px-3 py-2">
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-skct-navy"
        >
          <Home size={14} />
          Back to SKCT Portal Home
        </Link>
      </div>

      {/* Conversation List Grouped by Date */}
      <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {conversations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-skct-surface/60 px-3 py-5 text-center text-xs leading-relaxed text-slate-500">
            Ask any question about SKCT to start your session.
          </div>
        ) : (
          BUCKET_ORDER.map((bucket) => {
            const items = groupedConversations[bucket];
            if (!items.length) return null;
            return (
              <div key={bucket}>
                <div className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {bucket}
                </div>
                <div className="space-y-1">
                  {items.map((conv) => {
                    const isActive = activeConvId === conv.id;
                    const displayTitle = generatedTitles[conv.id] || conv.title;

                    if (editingId === conv.id) {
                      return (
                        <form
                          key={conv.id}
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitRename(conv.id);
                          }}
                          className="flex items-center gap-1 rounded-lg border border-skct-primary bg-blue-50/40 px-2 py-1.5"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            aria-label="Rename conversation"
                            className="min-w-0 flex-1 bg-transparent text-xs font-medium text-skct-navy outline-none"
                          />
                          <button
                            type="submit"
                            className="grid h-6 w-6 place-items-center rounded text-emerald-700 hover:bg-emerald-100"
                            aria-label="Save title"
                          >
                            <Check size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="grid h-6 w-6 place-items-center rounded text-slate-500 hover:bg-slate-200"
                            aria-label="Cancel rename"
                          >
                            <X size={13} />
                          </button>
                        </form>
                      );
                    }

                    if (confirmDeleteId === conv.id) {
                      return (
                        <div
                          key={conv.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-xs"
                        >
                          <span className="truncate font-semibold text-red-900">
                            Delete chat?
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeleteConversation(conv.id);
                              }}
                              className="rounded bg-skct-crimson px-2 py-1 text-[11px] font-bold text-white hover:bg-skct-crimson-dark"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={conv.id}
                        className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                          isActive
                            ? "bg-blue-50 font-semibold text-skct-primary ring-1 ring-skct-primary/20"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectConversation(conv.id)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          <MessageSquare
                            size={14}
                            className={`shrink-0 ${
                              isActive ? "text-skct-primary" : "text-slate-400"
                            }`}
                          />
                          <span className="truncate">{displayTitle}</span>
                        </button>

                        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => startRename(conv, e)}
                            aria-label={`Rename ${displayTitle}`}
                            title="Rename conversation"
                            className="grid h-6 w-6 place-items-center rounded text-slate-400 hover:bg-white hover:text-skct-primary"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingId(null);
                              setConfirmDeleteId(conv.id);
                            }}
                            aria-label={`Delete ${displayTitle}`}
                            title="Delete conversation"
                            className="grid h-6 w-6 place-items-center rounded text-slate-400 hover:bg-red-50 hover:text-skct-crimson"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Session / Optional Account Footer */}
      <div className="space-y-2 border-t border-slate-200 bg-skct-surface/50 p-3">
        {isGuest ? (
          <>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600">
                <Shield size={15} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-skct-navy">{userName}</div>
                <div className="truncate text-[11px] text-slate-500">{userEmail}</div>
              </div>
            </div>
            <Link
              to="/login"
              onClick={onCloseMobile}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-skct-primary transition hover:border-skct-primary/40 hover:bg-blue-50/50"
            >
              <LogIn size={13} />
              Sign in to save history permanently
            </Link>
          </>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-skct-primary text-xs font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-skct-navy">{userName}</div>
                <div className="truncate text-[11px] text-slate-500">{userEmail}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-skct-crimson"
            >
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
