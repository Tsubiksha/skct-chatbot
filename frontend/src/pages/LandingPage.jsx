import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  FileCheck2,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  History,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import { savePendingQuestion } from "../lib/pendingPrompt";

const HERO_SUGGESTIONS = [
  "What undergraduate and postgraduate courses are offered at SKCT?",
  "How does TNEA admission work at SKCT?",
  "Tell me about SKCT placements and top recruiters",
  "Does SKCT provide hostel and transport facilities?",
];

const EXPLORE_CATEGORIES = [
  {
    id: "admissions",
    title: "Admissions",
    icon: GraduationCap,
    summary: "UG (TNEA), PG (TANCET), eligibility guidelines, and admission procedures.",
    officialUrl: "https://skct.edu.in/admissions/",
    details:
      "Admissions at Sri Krishna College of Technology follow Anna University norms, TNEA counselling for B.E./B.Tech programmes, and TANCET/GATE guidelines for M.E. and MBA.",
    questions: [
      "How can I apply for admission at SKCT?",
      "What is the admission process for B.E. and B.Tech at SKCT?",
      "What PG programmes can I apply for at SKCT?",
    ],
  },
  {
    id: "programmes",
    title: "Academic Programmes",
    icon: BookOpen,
    summary: "B.E., B.Tech, M.E., MBA, and Ph.D. degree pathways across disciplines.",
    officialUrl: "https://skct.edu.in/academics/departments/",
    details:
      "SKCT offers Undergraduate (B.E./B.Tech), Postgraduate (M.E./MBA), and Doctoral (Ph.D.) programmes under autonomous Anna University affiliation.",
    questions: [
      "What UG and PG programmes are offered at SKCT?",
      "Does SKCT offer an MBA programme?",
      "Which departments offer Ph.D. research programmes?",
    ],
  },
  {
    id: "departments",
    title: "Departments",
    icon: Building2,
    summary: "CSE, AI & DS, AI & ML, Cyber Security, IoT, IT, ECE, EEE, Mechanical, Civil & more.",
    officialUrl: "https://skct.edu.in/academics/departments/",
    details:
      "Explore specialized engineering, computing, management, and science & humanities departments along with labs and academic calendars.",
    questions: [
      "List all departments available at SKCT",
      "Tell me about the Computer Science and Engineering department at SKCT",
      "Tell me about the AI & DS department at SKCT",
    ],
  },
  {
    id: "faculty",
    title: "Faculty",
    icon: Users,
    summary: "Principal, Heads of Department, professors, and academic leadership.",
    officialUrl: "https://skct.edu.in/about-us/principal/",
    details:
      "Learn about SKCT's academic leadership, faculty members across engineering departments, and departmental Heads.",
    questions: [
      "Who is the Principal of SKCT?",
      "Tell me about the faculty in the CSE department",
      "Who are the academic leaders at SKCT?",
    ],
  },
  {
    id: "placements",
    title: "Placements",
    icon: Briefcase,
    summary: "Training & Placement cell, skill development, internships, and recruiters.",
    officialUrl: "https://skct.edu.in/",
    details:
      "SKCT's Career Services & Placement division coordinates technical training, aptitude preparation, internships, and campus recruitment drives.",
    questions: [
      "Tell me about placement opportunities and recruiters at SKCT",
      "What placement training is provided to students?",
      "Which companies visit SKCT for campus recruitment?",
    ],
  },
  {
    id: "research",
    title: "Research and Innovation",
    icon: FlaskConical,
    summary: "R&D cell, IPR cell, funded projects, Centres of Excellence, and MoUs.",
    officialUrl: "https://skct.edu.in/",
    details:
      "Discover SKCT's Research and Development cell, Intellectual Property Rights (IPR) cell, funded research projects, and industry-supported labs.",
    questions: [
      "Tell me about research and funded projects at SKCT",
      "What Centres of Excellence and industry labs exist at SKCT?",
      "Does SKCT have an IPR or innovation cell?",
    ],
  },
  {
    id: "facilities",
    title: "Campus Facilities",
    icon: Compass,
    summary: "Central library, smart classrooms, seminar halls, sports, and medical care.",
    officialUrl: "https://skct.edu.in/campus-tour/facilities/",
    details:
      "SKCT's Kovaipudur campus features a central library, conference and seminar halls, smart classrooms, yoga centre, food court, medical services, and sports grounds.",
    questions: [
      "What facilities are available on the SKCT campus?",
      "Tell me about the SKCT library and digital resources",
      "What sports facilities does SKCT offer?",
    ],
  },
  {
    id: "hostel-transport",
    title: "Hostel and Transport",
    icon: Bus,
    summary: "On-campus residential hostels, dining mess, and college bus connectivity.",
    officialUrl: "https://skct.edu.in/campus-tour/hostel/",
    details:
      "Separate hostel accommodations for students along with college bus routes connecting Coimbatore and neighbouring regions.",
    questions: [
      "Does SKCT provide hostel facilities and how do I apply?",
      "Tell me about SKCT college transport and bus facilities",
      "What amenities are available in the SKCT hostel?",
    ],
  },
  {
    id: "events",
    title: "Events and Activities",
    icon: Calendar,
    summary: "Technical seminars, hackathons, workshops, NSS/YRC, and cultural events.",
    officialUrl: "https://skct.edu.in/about-us/events/",
    details:
      "Stay informed on seminars, workshops, symposia, NSS/YRC community programmes, and annual campus celebrations.",
    questions: [
      "What recent events and workshops were conducted at SKCT?",
      "Tell me about student clubs, NSS, and YRC activities at SKCT",
      "What technical symposiums or hackathons happen at SKCT?",
    ],
  },
  {
    id: "contact",
    title: "Contact Information",
    icon: Phone,
    summary: "Kovaipudur campus address, telephone helpline, and official email addresses.",
    officialUrl: "https://skct.edu.in/",
    details:
      "Sri Krishna College of Technology, Kovaipudur, Coimbatore – 641042, Tamil Nadu. Phone: 0422-2984567 / 0422-2984568. Email: info@skct.edu.in, principal@skct.edu.in.",
    questions: [
      "Where is SKCT located and how can I contact the college?",
      "What are the official phone numbers and email IDs for SKCT?",
    ],
  },
];

const CAPABILITIES = [
  {
    icon: MessageSquare,
    title: "Ask questions about the college",
    description:
      "Get clear, conversational answers on admissions, regulations, events, and campus services without searching through dozens of web pages.",
  },
  {
    icon: GraduationCap,
    title: "Discover academic programmes",
    description:
      "Compare engineering branches, postgraduate specialisations, departmental highlights, and academic calendars in seconds.",
  },
  {
    icon: Briefcase,
    title: "Explore placement opportunities",
    description:
      "Learn about career training programmes, industry collaborations, and companies that recruit from the SKCT campus.",
  },
  {
    icon: MapPin,
    title: "Find campus information",
    description:
      "Look up library hours, hostel details, transport connectivity, sports facilities, and verified college contact details.",
  },
  {
    icon: FileCheck2,
    title: "Access source-backed answers",
    description:
      "Every response includes clickable links and excerpts from the retrieved SKCT website pages so you can verify details directly.",
  },
  {
    icon: History,
    title: "Continue previous conversations",
    description:
      "Sign in to save your campus questions, rename topics, search past discussions, and pick up right where you left off.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Ask your question",
    description:
      "Type or speak any question about SKCT — from admission criteria to department facilities or placement drives.",
  },
  {
    step: "02",
    title: "Relevant information is retrieved",
    description:
      "The assistant searches indexed Sri Krishna College of Technology pages and connected campus entities for accurate context.",
  },
  {
    step: "03",
    title: "Receive a source-backed answer",
    description:
      "Read a clear, structured response accompanied by direct links to the official SKCT pages used to answer your question.",
  },
];

const FAQS = [
  {
    question: "What courses are offered at SKCT?",
    answer:
      "Sri Krishna College of Technology offers Undergraduate (B.E. / B.Tech) programmes including CSE, AI & DS, CSE (AI & ML), CSE (Cyber Security), CSE (IoT), IT, ECE, EEE, Mechanical Engineering, and Civil Engineering, alongside Postgraduate (M.E. specialisations & MBA) and Ph.D. programmes.",
    prompt: "What are all the UG, PG, and PhD courses offered at SKCT?",
  },
  {
    question: "How can I apply for admission?",
    answer:
      "Undergraduate B.E./B.Tech admissions are governed by Anna University norms and Tamil Nadu Engineering Admissions (TNEA) counselling. Postgraduate M.E. and MBA admissions follow TANCET/state counselling guidelines. Visit skct.edu.in/admissions/ or ask the AI assistant for current admission guidance.",
    prompt: "How can I apply for admission at SKCT?",
  },
  {
    question: "What placement opportunities are available?",
    answer:
      "SKCT has a dedicated Career Services & Placement cell that provides aptitude, technical, and soft-skills training and coordinates campus recruitment across IT services, product engineering, and core manufacturing companies.",
    prompt: "What placement opportunities and recruiters are available at SKCT?",
  },
  {
    question: "Does SKCT provide hostel facilities?",
    answer:
      "Yes, SKCT provides separate residential hostel facilities with dining and student amenities, as well as hostel application details published on the campus tour portal at skct.edu.in/campus-tour/hostel/.",
    prompt: "Does SKCT provide hostel facilities and what amenities are included?",
  },
  {
    question: "How can I contact the college?",
    answer:
      "Sri Krishna College of Technology is located at Kovaipudur, Coimbatore – 641042, Tamil Nadu. You can reach the campus at 0422-2984567 or 0422-2984568, or email info@skct.edu.in and principal@skct.edu.in.",
    prompt: "How can I contact SKCT and what is the campus address?",
  },
  {
    question: "What information can the AI assistant provide?",
    answer:
      "The SKCT AI Assistant answers questions grounded in scraped public content from skct.edu.in — covering departments, faculty, admissions, placements, events, research, hostel, library, sports, and contact information, with source links for verification.",
    prompt: "What topics can the SKCT AI Assistant help me with?",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [heroQuestion, setHeroQuestion] = useState("");
  const [activeCategory, setActiveCategory] = useState(null);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 60);
      }
    }
  }, [location.hash]);

  const routeQuestionToAssistant = (questionText) => {
    const clean = (questionText || "").trim();
    if (clean) {
      savePendingQuestion(clean);
    }
    navigate("/chat");
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    routeQuestionToAssistant(heroQuestion);
  };

  return (
    <div id="home" className="min-h-screen flex flex-col bg-skct-surface text-slate-800">
      <Header />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-skct-navy text-white">
          {/* Authentic SKCT Campus Background Photograph */}
          <div className="absolute inset-0">
            <img
              src="/skct/skct-campus-banner1.jpg"
              alt="Sri Krishna College of Technology campus building and lawns in Kovaipudur, Coimbatore"
              className="h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(105deg, rgba(23, 33, 77, 0.94) 0%, rgba(23, 33, 77, 0.86) 54%, rgba(19, 50, 147, 0.74) 100%)",
              }}
            />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:py-24">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                  <Sparkles size={13} className="text-skct-ice" />
                  SKCT AI Assistant &middot; Your Intelligent Campus Companion
                </div>

                <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
                  Discover SKCT.{" "}
                  <span className="text-skct-ice">Just Ask.</span>
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                  Your intelligent campus companion for admissions, academics, placements,
                  faculty, research, and campus life. Get reliable answers grounded in
                  Sri Krishna College of Technology&apos;s website information.
                </p>

                {/* Interactive Hero Question Form */}
                <form
                  onSubmit={handleHeroSubmit}
                  className="mt-7 rounded-xl border border-white/20 bg-white p-2 shadow-elevated"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="flex flex-1 items-center gap-2.5 px-2.5">
                      <Search size={18} className="shrink-0 text-skct-primary" />
                      <label htmlFor="hero-question-input" className="sr-only">
                        Ask anything about SKCT
                      </label>
                      <input
                        id="hero-question-input"
                        type="text"
                        value={heroQuestion}
                        onChange={(e) => setHeroQuestion(e.target.value)}
                        placeholder="Ask anything about SKCT..."
                        className="w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none sm:text-[15px]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-skct-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-skct-royal"
                    >
                      Ask SKCT AI
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </form>

                {/* Suggested Questions */}
                <div className="mt-4">
                  <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-200">
                    Try asking
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {HERO_SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => routeQuestionToAssistant(q)}
                        className="max-w-full whitespace-normal break-words rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-left text-xs font-medium text-white backdrop-blur-sm transition hover:border-skct-ice hover:bg-white/20"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => routeQuestionToAssistant(heroQuestion)}
                    className="inline-flex items-center gap-2 rounded-lg bg-skct-crimson px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-skct-crimson-dark"
                  >
                    <MessageSquare size={16} />
                    Ask SKCT AI
                  </button>
                  <a
                    href="#explore"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    Explore College
                  </a>
                </div>
              </div>

              {/* Right Institutional Overview Card */}
              <div className="hidden lg:block">
                <div className="rounded-2xl border border-white/15 bg-white/95 p-6 text-slate-800 shadow-elevated backdrop-blur">
                  <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                    <img
                      src="/skct/skct-emblem.png"
                      alt="SKCT Crest"
                      className="h-12 w-12 rounded-full object-contain"
                    />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-skct-crimson">
                        Est. 1985 &middot; Coimbatore
                      </div>
                      <h2 className="text-base font-bold text-skct-navy">
                        Sri Krishna College of Technology
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-600">
                    Located in Kovaipudur, Coimbatore, SKCT is an autonomous engineering
                    institution affiliated with Anna University, offering UG, PG, and Ph.D.
                    programmes across engineering, technology, and management.
                  </p>

                  <div className="mt-5 space-y-2.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="shrink-0 text-skct-primary" />
                      <span>Grounded strictly in retrieved skct.edu.in pages</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="shrink-0 text-skct-primary" />
                      <span>Clickable source citations for every response</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="shrink-0 text-skct-primary" />
                      <span>Instant access — no account required</span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-xs">
                    <a
                      href="https://skct.edu.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-skct-primary hover:text-skct-crimson"
                    >
                      Visit Official Website <ExternalLink size={12} />
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate("/chat")}
                      className="font-semibold text-skct-primary hover:text-skct-crimson"
                    >
                      Open AI Assistant &rarr;
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT SKCT STRIP */}
        <section id="about" className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-skct-crimson">
                <Award size={14} />
                About Sri Krishna College of Technology
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-skct-navy">
                A Digital Campus Companion Built for Clarity
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Whether you are an applicant checking admission pathways, a student looking
                up departmental regulations, or a parent exploring hostel and placement
                information, SKCT AI Assistant brings verified institutional pages into one
                accessible conversational portal.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:shrink-0">
              <div className="rounded-xl border border-slate-200 bg-skct-surface px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-wide text-skct-primary">
                  Location
                </div>
                <div className="mt-1 text-sm font-semibold text-skct-navy">
                  Kovaipudur, Coimbatore
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-skct-surface px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-wide text-skct-primary">
                  Programmes
                </div>
                <div className="mt-1 text-sm font-semibold text-skct-navy">
                  UG, PG &amp; Ph.D.
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-skct-surface px-4 py-3">
                <div className="text-xs font-bold uppercase tracking-wide text-skct-primary">
                  Portal Grounding
                </div>
                <div className="mt-1 text-sm font-semibold text-skct-navy">
                  skct.edu.in Sources
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* EXPLORE SKCT SECTION */}
        <section id="explore" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-skct-crimson">
                Campus Directory
              </div>
              <h2 className="mt-1 text-2xl font-bold text-skct-navy sm:text-3xl">
                Explore SKCT by Topic
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">
                Select any category below to view key details and launch a guided question
                in the AI Assistant.
              </p>
            </div>
            <button
              type="button"
              onClick={() => routeQuestionToAssistant("")}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-skct-primary/30 bg-white px-4 py-2 text-xs font-bold text-skct-primary transition hover:bg-blue-50 sm:self-auto"
            >
              Open Full Assistant
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {EXPLORE_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isSelected = activeCategory?.id === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`group flex flex-col items-start rounded-xl border bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-skct-primary/50 hover:shadow-elevated ${
                    isSelected
                      ? "border-skct-primary ring-2 ring-skct-primary/20"
                      : "border-slate-200"
                  }`}
                >
                  <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-skct-primary transition group-hover:bg-skct-primary group-hover:text-white">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-skct-navy">
                    {category.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {category.summary}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-skct-primary">
                    Explore <ArrowRight size={12} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Interactive Category Preview Drawer/Panel */}
          {activeCategory && (
            <div
              role="region"
              aria-label={`${activeCategory.title} details`}
              className="mt-6 rounded-xl border border-skct-ice bg-white p-6 shadow-elevated animate-[fadeIn_180ms_ease-out]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-skct-primary text-white">
                    <activeCategory.icon size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-skct-navy">
                      {activeCategory.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {activeCategory.details}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close category details"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ask the AI Assistant about {activeCategory.title}
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeCategory.questions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => routeQuestionToAssistant(q)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-skct-surface px-3.5 py-2 text-xs font-semibold text-skct-navy transition hover:border-skct-primary hover:bg-blue-50 hover:text-skct-primary"
                    >
                      <MessageSquare size={13} />
                      {q}
                    </button>
                  ))}
                  <a
                    href={activeCategory.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    Official SKCT Page <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* AI ASSISTANT CAPABILITIES SECTION */}
        <section className="border-y border-slate-200 bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <div className="text-xs font-bold uppercase tracking-wider text-skct-crimson">
                Built for Students, Parents &amp; Faculty
              </div>
              <h2 className="mt-1 text-2xl font-bold text-skct-navy sm:text-3xl">
                What SKCT AI Assistant Can Do
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Designed to make official college information easy to discover, verify,
                and revisit whenever you need it.
              </p>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200 bg-skct-surface/60 p-6 transition hover:border-skct-primary/30 hover:bg-white hover:shadow-card"
                  >
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-skct-primary/10 text-skct-primary">
                      <Icon size={20} />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-skct-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-wider text-skct-crimson">
              Simple Process
            </div>
            <h2 className="mt-1 text-2xl font-bold text-skct-navy sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              From your question to a clear, source-verified college answer in three steps.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-slate-200 bg-white p-6 shadow-card"
              >
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-skct-navy text-xs font-extrabold text-white">
                  {item.step}
                </div>
                <h3 className="mt-4 text-base font-bold text-skct-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section id="faq" className="border-t border-slate-200 bg-white py-14 lg:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-skct-crimson">
                <HelpCircle size={14} />
                Frequently Asked Questions
              </div>
              <h2 className="mt-1 text-2xl font-bold text-skct-navy sm:text-3xl">
                Common Questions About SKCT
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Browse quick answers or open any topic directly in the AI Assistant for
                full supporting sources.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openFaqIdx === index;
                return (
                  <div
                    key={faq.question}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-skct-surface/50"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-100/70"
                    >
                      <span className="text-sm font-bold text-skct-navy sm:text-[15px]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-skct-primary" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-slate-200 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600">
                        <p>{faq.answer}</p>
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => routeQuestionToAssistant(faq.prompt)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-skct-primary hover:text-skct-crimson"
                          >
                            Ask SKCT AI for complete details <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
