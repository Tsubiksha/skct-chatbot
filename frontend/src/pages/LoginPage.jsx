import React, { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageSquare,
} from "lucide-react";
import { login } from "../lib/api";
import { peekPendingQuestion } from "../lib/pendingPrompt";
import BrandLogo from "../components/common/BrandLogo";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pendingQuestion = useMemo(() => peekPendingQuestion(), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter both your email address and password.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await login(trimmedEmail, password);
      navigate("/chat");
    } catch (err) {
      setError(err.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-skct-surface lg:grid lg:grid-cols-2">
      {/* Left Institutional Campus Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-skct-navy p-10 text-white lg:flex">
        <div className="absolute inset-0">
          <img
            src="/skct/skct-campus-banner.jpg"
            alt="Sri Krishna College of Technology campus grounds in Coimbatore"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, rgba(23, 33, 77, 0.94) 0%, rgba(23, 33, 77, 0.85) 55%, rgba(19, 50, 147, 0.78) 100%)",
            }}
          />
        </div>

        <div className="relative z-10">
          <BrandLogo to="/" variant="dark" subtitle="Your Intelligent Campus Companion" />
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div>
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-skct-ice">
              SKCT Digital Companion
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white">
              Sign in to access SKCT AI Assistant
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              Ask questions about admissions, programmes, placements, faculty, and campus
              life with saved conversation history and verified website citations.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-slate-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Persistent campus conversations across sessions</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Source-backed answers from skct.edu.in</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Interactive Knowledge Graph explorer included</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-300">
          Sri Krishna College of Technology &middot; Kovaipudur, Coimbatore – 641042
        </div>
      </div>

      {/* Right Authentication Form */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-8 sm:px-8 lg:min-h-0 lg:px-14">
        <div className="mx-auto w-full max-w-md min-w-0">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="lg:hidden">
              <BrandLogo to="/" variant="light" compact />
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-skct-primary"
            >
              <ArrowLeft size={14} />
              Return to Homepage
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-elevated sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-skct-navy">Welcome back</h2>
              <p className="mt-1 text-sm text-slate-600">
                Sign in with your account to continue to SKCT AI Assistant.
              </p>
            </div>

            {pendingQuestion && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs text-skct-navy">
                <MessageSquare size={15} className="mt-0.5 shrink-0 text-skct-primary" />
                <div>
                  <div className="font-bold">Question queued</div>
                  <p className="mt-0.5 line-clamp-2 text-slate-700">
                    &ldquo;{pendingQuestion}&rdquo; will be asked automatically after sign in.
                  </p>
                </div>
              </div>
            )}

            {sessionExpired && !error && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                <span>Your session has expired. Please sign in again to continue.</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800"
              >
                <AlertCircle size={16} className="mt-0.5 shrink-0 text-skct-crimson" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@skct.edu.in"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-skct-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-skct-royal disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
              New to SKCT AI Assistant?{" "}
              <Link
                to="/signup"
                className="font-bold text-skct-primary hover:text-skct-crimson hover:underline"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
