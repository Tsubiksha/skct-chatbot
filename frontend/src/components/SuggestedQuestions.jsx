import React from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  FlaskConical,
  GraduationCap,
  Users,
} from "lucide-react";

const SUGGESTED_GROUPS = [
  {
    category: "Admissions",
    icon: GraduationCap,
    questions: [
      "How can I apply for admission to B.E. / B.Tech programmes at SKCT?",
      "What is the SKCT TNEA counselling and eligibility process?",
    ],
  },
  {
    category: "Academics",
    icon: BookOpen,
    questions: [
      "What UG, PG, and Ph.D. programmes are offered at SKCT?",
      "Tell me about the academic calendar and exam regulations.",
    ],
  },
  {
    category: "Placements",
    icon: Briefcase,
    questions: [
      "What placement opportunities and recruiters are available at SKCT?",
      "What training programmes does the Placement Cell organize?",
    ],
  },
  {
    category: "Campus Life",
    icon: Building2,
    questions: [
      "Does SKCT provide hostel, library, and sports facilities?",
      "How can I contact Sri Krishna College of Technology?",
    ],
  },
  {
    category: "Faculty",
    icon: Users,
    questions: [
      "Who is the Principal of SKCT?",
      "Tell me about the faculty in the CSE and AI & DS departments.",
    ],
  },
  {
    category: "Research",
    icon: FlaskConical,
    questions: [
      "What research cells, funded projects, and Centres of Excellence exist at SKCT?",
      "Does SKCT have an IPR cell or industry-supported labs?",
    ],
  },
];

export default function SuggestedQuestions({ onSelect }) {
  return (
    <div className="mx-auto w-full max-w-4xl py-6 sm:py-10">
      <div className="text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-card">
          <img
            src="/skct/skct-emblem.png"
            alt="Sri Krishna College of Technology emblem"
            className="h-full w-full rounded-full object-contain"
          />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-skct-navy sm:text-3xl">
          Welcome to SKCT AI Assistant
        </h1>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          How can I help you today?
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SUGGESTED_GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <div
              key={group.category}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-card"
            >
              <div className="mb-3 flex items-center gap-2.5">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-skct-primary">
                  <Icon size={16} />
                </div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-skct-navy">
                  {group.category}
                </h2>
              </div>
              <div className="flex flex-1 flex-col gap-2">
                {group.questions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onSelect(q)}
                    className="rounded-lg border border-slate-200/80 bg-skct-surface/70 px-3 py-2.5 text-left text-xs font-medium leading-relaxed text-slate-700 transition hover:border-skct-primary/50 hover:bg-blue-50/70 hover:text-skct-primary"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
