import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ExternalLink,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  X,
} from "lucide-react";
import BrandLogo from "./BrandLogo";
import { savePendingQuestion } from "../../lib/pendingPrompt";

const NAV_ITEMS = [
  { label: "Home", href: "#home", type: "anchor" },
  {
    label: "Academics",
    type: "prompt",
    prompt: "What undergraduate, postgraduate, and Ph.D. programmes and departments are offered at SKCT?",
  },
  {
    label: "Admissions",
    type: "prompt",
    prompt: "How can I apply for admission at SKCT and what is the TNEA counselling process?",
  },
  {
    label: "Placements",
    type: "prompt",
    prompt: "Tell me about SKCT placements, training cell, and recruiting companies.",
  },
  {
    label: "Campus Life",
    type: "prompt",
    prompt: "Tell me about SKCT campus facilities, hostel, library, transport, and sports.",
  },
  { label: "Contact", href: "#contact", type: "anchor" },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleNavClick = (item) => {
    setMobileOpen(false);

    if (item.type === "prompt") {
      savePendingQuestion(item.prompt);
      navigate("/chat");
      return;
    }

    const id = item.href.replace("#", "");
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAskAI = () => {
    setMobileOpen(false);
    navigate("/chat");
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
      {/* Institutional Top Bar */}
      <div className="hidden border-b border-blue-900/20 bg-skct-navy text-xs text-slate-200 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} className="text-skct-ice" />
              Kovaipudur, Coimbatore – 641042, Tamil Nadu
            </span>
            <a
              href="tel:04222984567"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
            >
              <Phone size={13} className="text-skct-ice" />
              0422-2984567 / 2984568
            </a>
          </div>
          <a
            href="https://skct.edu.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-skct-ice transition-colors hover:text-white"
          >
            Official SKCT Website
            <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandLogo to="/" variant="light" />

          {/* Simplified Public Desktop Nav */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="rounded-lg px-3.5 py-2 text-[13px] font-semibold text-slate-700 transition hover:bg-blue-50/70 hover:text-skct-primary"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Primary Public CTA */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={handleAskAI}
              className="inline-flex items-center gap-2 rounded-lg bg-skct-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-skct-royal"
            >
              <MessageSquare size={14} />
              Ask AI
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-skct-navy transition hover:bg-slate-100 lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-800 transition hover:bg-blue-50 hover:text-skct-primary"
              >
                <span>{item.label}</span>
                <ArrowRight size={14} className="text-slate-400" />
              </button>
            ))}
          </nav>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleAskAI}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-skct-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-skct-royal"
            >
              <MessageSquare size={16} />
              Ask AI
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
