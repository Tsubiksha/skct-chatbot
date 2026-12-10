import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import {
  adminLogin,
  adminSetup,
  getAdminStatus,
  isAdminAuthenticated,
} from "../lib/api";
import BrandLogo from "../components/common/BrandLogo";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminAuthenticated()) {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    let cancelled = false;
    getAdminStatus()
      .then((res) => {
        if (!cancelled) {
          setHasAdmin(Boolean(res?.has_admin));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasAdmin(true);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingStatus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanName = username.trim();

    if (!cleanEmail || !password || (!hasAdmin && !cleanName)) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!hasAdmin && password.length < 8) {
      setError("Administrator password must be at least 8 characters long.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      if (hasAdmin) {
        await adminLogin(cleanEmail, password);
      } else {
        await adminSetup(cleanName, cleanEmail, password);
      }
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Administrator authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-skct-surface lg:grid lg:grid-cols-2">
      {/* Left Institutional Admin Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-skct-navy p-10 text-white lg:flex">
        <div className="absolute inset-0">
          <img
            src="/skct/skct-campus-banner.jpg"
            alt="Sri Krishna College of Technology campus"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, rgba(23, 33, 77, 0.95) 0%, rgba(23, 33, 77, 0.88) 55%, rgba(19, 50, 147, 0.8) 100%)",
            }}
          />
        </div>

        <div className="relative z-10">
          <BrandLogo to="/" variant="dark" subtitle="Administration & Diagnostics" />
        </div>

        <div className="relative z-10 max-w-lg space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-skct-ice">
            <ShieldCheck size={13} />
            Protected Administrator Portal
          </span>
          <h1 className="text-3xl font-extrabold leading-tight text-white">
            SKCT GraphRAG Management &amp; Knowledge Explorer
          </h1>
          <p className="text-sm leading-relaxed text-slate-200">
            Sign in with an administrator account to inspect system diagnostics, monitor
            website scraping, rebuild knowledge graph relationships, and present the
            interactive entity graph.
          </p>
        </div>

        <div className="relative z-10 text-xs text-slate-300">
          Public campus users can chat directly without logging in on the main portal.
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-8 sm:px-8 lg:min-h-0 lg:px-14">
        <div className="mx-auto w-full max-w-md min-w-0">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="lg:hidden">
              <BrandLogo to="/" variant="light" compact subtitle="Admin Portal" />
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-skct-primary"
            >
              <ArrowLeft size={14} />
              Return to Public Portal
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-elevated sm:p-8">
            <div className="mb-6">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-skct-primary">
                <ShieldCheck size={13} />
                {hasAdmin ? "Administrator Sign In" : "Initial Administrator Setup"}
              </div>
              <h2 className="text-2xl font-bold text-skct-navy">
                {hasAdmin ? "Admin Access" : "Configure Admin Account"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {hasAdmin
                  ? "Enter your administrator credentials to manage the SKCT knowledge base."
                  : "No administrator account exists yet. Create the initial admin account to secure the dashboard."}
              </p>
            </div>

            {sessionExpired && !error && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-600" />
                <span>Administrator session expired or unauthorized. Please sign in.</span>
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

            {checkingStatus ? (
              <div className="py-8 text-center text-xs font-semibold text-slate-500">
                Checking administrator configuration...
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {!hasAdmin && (
                  <div>
                    <label
                      htmlFor="admin-username"
                      className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                    >
                      Administrator Name
                    </label>
                    <div className="relative">
                      <User
                        size={16}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        id="admin-username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g., SKCT Admin"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Administrator Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@skct.edu.in"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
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
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={hasAdmin ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={hasAdmin ? "Enter admin password" : "Minimum 8 characters"}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-skct-primary focus:ring-2 focus:ring-skct-primary/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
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
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-skct-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-skct-royal disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      {hasAdmin ? "Signing in..." : "Creating Admin..."}
                    </>
                  ) : (
                    <>
                      {hasAdmin ? "Sign In to Admin Portal" : "Create Admin & Continue"}
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

