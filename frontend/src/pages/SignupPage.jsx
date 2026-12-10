import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MessageSquare,
  User,
} from "lucide-react";
import { signup } from "../lib/api";
import { peekPendingQuestion } from "../lib/pendingPrompt";
import BrandLogo from "../components/common/BrandLogo";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function evaluatePasswordStrength(password = "") {
  const checks = {
    length: password.length >= 8,
    letter: /[A-Za-z]/.test(password),
    numberOrSymbol: /[0-9!@#$%^&*(),.?":{}|<>]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label =
    !password
      ? ""
      : score <= 1
      ? "Weak"
      : score === 2
      ? "Moderate"
      : "Strong";
  return { checks, score, label };
}

export default function SignupPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pendingQuestion = useMemo(() => peekPendingQuestion(), []);
  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = username.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password) {
      setError("Please fill in your full name, email address, and password.");
      return;
    }
    if (cleanName.length < 2) {
      setError("Full name must be at least 2 characters long.");
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await signup(cleanName, cleanEmail, password);
      navigate("/chat");
    } catch (err) {
      setError(
        err.message ||
          "Unable to create account. That username or email may already be registered."
      );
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
            alt="Sri Krishna College of Technology campus in Coimbatore"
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
              Create Your Account
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white">
              Join SKCT AI Assistant
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">
              Create an account to save your conversations about Sri Krishna College of
              Technology, revisit answers anytime, and explore the interactive campus
              knowledge graph.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-slate-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Save and organize your college inquiries by topic</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Grounded answers with direct skct.edu.in references</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={15} className="shrink-0 text-skct-ice" />
              <span>Built for students, parents, faculty, and applicants</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-300">
          Sri Krishna College of Technology &middot; Kovaipudur, Coimbatore – 641042
        </div>
      </div>

      {/* Right Signup Form */}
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
              <h2 className="text-2xl font-bold text-skct-navy">Create account</h2>
              <p className="mt-1 text-sm text-slate-600">
                Get started with your personalized SKCT campus assistant.
              </p>
            </div>

            {pendingQuestion && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs text-skct-navy">
                <MessageSquare size={15} className="mt-0.5 shrink-0 text-skct-primary" />
                <div>
                  <div className="font-bold">Question queued</div>
                  <p className="mt-0.5 line-clamp-2 text-slate-700">
                    &ldquo;{pendingQuestion}&rdquo; will open right after registration.
                  </p>
                </div>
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
                  htmlFor="signup-username"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Full Name or Username
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="signup-username"
                    type="text"
                    autoComplete="name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g., Arjun Kumar"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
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
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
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
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters (8+ recommended)"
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

                {/* Password Strength Guidance */}
                {password.length > 0 && (
                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-600">Password strength</span>
                      <span
                        className={
                          strength.score <= 1
                            ? "text-skct-crimson"
                            : strength.score === 2
                            ? "text-amber-600"
                            : "text-emerald-700"
                        }
                      >
                        {strength.label}
                      </span>
                    </div>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {[1, 2, 3].map((bar) => (
                        <div
                          key={bar}
                          className={`h-1.5 rounded-full transition-colors ${
                            strength.score >= bar
                              ? strength.score <= 1
                                ? "bg-skct-crimson"
                                : strength.score === 2
                                ? "bg-amber-500"
                                : "bg-emerald-600"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                      <li className="flex items-center gap-1.5">
                        <Check
                          size={12}
                          className={
                            strength.checks.length ? "text-emerald-600" : "text-slate-300"
                          }
                        />
                        At least 8 characters
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check
                          size={12}
                          className={
                            strength.checks.letter ? "text-emerald-600" : "text-slate-300"
                          }
                        />
                        Includes letters
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check
                          size={12}
                          className={
                            strength.checks.numberOrSymbol
                              ? "text-emerald-600"
                              : "text-slate-300"
                          }
                        />
                        Includes a number or symbol
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-skct-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-skct-royal disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-skct-primary hover:text-skct-crimson hover:underline"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
