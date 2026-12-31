import React, { useEffect, useState, useMemo } from "react";
import {
  HiOutlineRefresh,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineMail,
} from "react-icons/hi";
import { BsHouseDoorFill } from "react-icons/bs";

const DEFAULT_STEPS = [
  { id: "db", label: "Step 1: Database Optimization", status: "done", tag: "Completed", weight: 100 },
  { id: "server", label: "Step 2: Server Upgrades", status: "done", tag: "Completed", weight: 100 },
  {
    id: "cache",
    label: "Step 3: Security & Cache Refresh",
    status: "active",
    tag: "In Progress - 75%",
    weight: 75,
  },
  { id: "verify", label: "Step 4: Final Verification", status: "pending", tag: "Up Next", weight: 0 },
];

const NOTIFY_STORAGE_KEY = "nestgen_maintenance_notify_email";

const MaintenanceScreen = ({
  siteName = "NestGen",
  estimatedMinutes = 19,
  steps = DEFAULT_STEPS,
  onRetry,
  onNotifySubmit,
  supportEmail = "ujjwalgupta1268@gmail.com",
}) => {
  const [secondsLeft, setSecondsLeft] = useState(estimatedMinutes * 60);
  const [email, setEmail] = useState("");
  const [savedEmail, setSavedEmail] = useState(() => {
    try {
      return localStorage.getItem(NOTIFY_STORAGE_KEY) || "";
    } catch {
      return "";
    }
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const overallProgress = useMemo(() => {
    if (!Array.isArray(steps) || steps.length === 0) return 0;
    const total = steps.reduce((acc, s) => {
      if (s?.status === "done") return acc + 100;
      if (typeof s?.weight === "number") return acc + s.weight;
      return acc;
    }, 0);
    return Math.min(100, Math.round(total / steps.length));
  }, [steps]);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const formattedCheckedAt = lastCheckedAt.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const handleNotify = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setIsSubmitting(true);
    setStatusMessage("");
    try {
      if (onNotifySubmit) {
        await onNotifySubmit(trimmed);
      }
      try {
        localStorage.setItem(NOTIFY_STORAGE_KEY, trimmed);
      } catch {
        // Ignore storage quota or private mode restrictions
      }
      setSavedEmail(trimmed);
      setEmail("");
      setStatusMessage(`We'll alert ${trimmed} as soon as ${siteName} is live.`);
    } catch {
      setStatusMessage("Couldn't register that email right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (onRetry) {
        await onRetry();
      } else {
        window.location.reload();
      }
    } finally {
      setLastCheckedAt(new Date());
      setTimeout(() => setIsRefreshing(false), 350);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center p-4 sm:p-6">
      <style>{`
        @keyframes nestFloatMain {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes nestFloatAlt {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(6px); }
        }
        @keyframes nestShimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }
        .nest-float-main { animation: nestFloatMain 4.4s ease-in-out infinite; }
        .nest-float-alt { animation: nestFloatAlt 3.8s ease-in-out infinite; }
        .nest-shimmer { animation: nestShimmer 2.6s ease-in-out infinite; }
        .nest-left-pane {
          background-color: #0d7a66;
          background-image:
            radial-gradient(circle at 50% 42%, rgba(110, 231, 183, 0.28), rgba(13, 122, 102, 0) 55%),
            linear-gradient(155deg, #14967e 0%, #0b7361 52%, #064e42 100%);
        }
        .nest-grid-overlay {
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
          background-size: 32px 32px;
        }
      `}</style>

      <div className="w-full max-w-5xl rounded-3xl bg-white shadow-2xl shadow-slate-900/10 border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Visual Pane */}
        <div className="nest-left-pane lg:col-span-5 relative overflow-hidden text-white p-8 flex flex-col justify-between min-h-[380px]">
          <div
            aria-hidden="true"
            className="nest-grid-overlay pointer-events-none absolute inset-0 opacity-75"
          />

          {/* Blueprint floorplan accents */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 150"
            className="pointer-events-none absolute right-0 top-0 w-48 opacity-25"
            fill="none"
            stroke="#d1fae5"
            strokeWidth="1.2"
          >
            <rect x="40" y="8" width="165" height="115" />
            <rect x="70" y="28" width="68" height="58" />
            <line x1="138" y1="8" x2="138" y2="123" />
            <line x1="40" y1="68" x2="205" y2="68" />
            <circle cx="104" cy="57" r="16" strokeDasharray="3 3" />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 220 130"
            className="pointer-events-none absolute left-0 bottom-0 w-44 opacity-25"
            fill="none"
            stroke="#d1fae5"
            strokeWidth="1.2"
          >
            <rect x="10" y="18" width="135" height="102" />
            <rect x="34" y="38" width="52" height="52" />
            <line x1="86" y1="18" x2="86" y2="120" />
            <line x1="10" y1="70" x2="145" y2="70" />
          </svg>

          <div className="h-4" />

          {/* Center Frosted House + Floating Mini Badges */}
          <div className="relative z-10 flex flex-col items-center text-center my-6">
            <div className="relative w-52 h-44 flex items-center justify-center">
              <div
                className="nest-float-main relative flex h-32 w-32 items-center justify-center rounded-3xl border border-white/40 shadow-[0_20px_45px_rgba(2,44,34,0.45)]"
                style={{
                  background: "rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <BsHouseDoorFill size={60} className="text-white" />
              </div>

              <div
                className="nest-float-alt absolute top-1 right-2 flex h-11 w-11 items-center justify-center rounded-xl border border-white/40 shadow-lg"
                style={{
                  background: "rgba(255, 255, 255, 0.22)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <BsHouseDoorFill size={19} className="text-white" />
              </div>

              <div
                className="nest-float-alt absolute bottom-2 left-1 flex h-11 w-11 items-center justify-center rounded-xl border border-white/40 shadow-lg"
                style={{
                  animationDelay: "0.7s",
                  background: "rgba(255, 255, 255, 0.22)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <BsHouseDoorFill size={19} className="text-white" />
              </div>
            </div>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white">
              {siteName}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-emerald-50">
              Polishing listings, search &amp; security
            </p>
          </div>

          {/* Bottom status line */}
          <div className="relative z-10 text-center text-xs text-emerald-50">
            <span>Status: Scheduled Upgrade</span>
            <span className="mx-2 text-emerald-200">•</span>
            <span className="font-semibold text-white">Active</span>
          </div>
        </div>

        {/* Right Details & Controls Pane */}
        <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 border border-teal-200/80">
              Maintenance Mode
            </span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              Last checked: {formattedCheckedAt}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Platform Maintenance in Progress
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            We&apos;re tuning servers, updating property data, and improving
            response speeds. Your session will resume as soon as upgrades finish.
          </p>

          {/* Countdown Strip */}
          <div className="mt-5 rounded-2xl border border-slate-200/90 bg-slate-50/60 px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {[
                { label: "Hours", val: hrs },
                { label: "Mins", val: mins },
                { label: "Secs", val: secs },
              ].map((unit, idx) => (
                <React.Fragment key={unit.label}>
                  {idx > 0 && (
                    <span className="text-lg font-bold text-slate-300 -mt-4">
                      :
                    </span>
                  )}
                  <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-1.5 min-w-[56px] text-center shadow-sm">
                    <div className="text-xl font-bold tabular-nums text-slate-900 leading-tight">
                      {unit.val}
                    </div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
                      {unit.label}
                    </div>
                  </div>
                </React.Fragment>
              ))}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600" />
              </span>
              Live
            </span>
          </div>

          {/* Horizontal Progress Bar */}
          <div className="mt-4 rounded-xl border border-slate-200/90 bg-white px-4 py-3">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-800">
                {overallProgress}% Complete{" "}
                <span className="font-normal text-slate-500">
                  - Server Upgrades &amp; Tuning
                </span>
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 transition-all duration-500 relative overflow-hidden"
                style={{ width: `${overallProgress}%` }}
              >
                <span className="nest-shimmer absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              </div>
            </div>
          </div>

          {/* Connected Step Checklist */}
          <div className="relative mt-4 px-1">
            <span
              aria-hidden="true"
              className="absolute left-[15px] top-4 bottom-4 w-px bg-slate-200"
            />
            <ul className="space-y-2.5">
              {steps.map((step) => (
                <li
                  key={step.id || step.label}
                  className="relative flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white shrink-0">
                      {step.status === "done" && (
                        <HiOutlineCheckCircle
                          size={19}
                          className="text-emerald-600"
                        />
                      )}
                      {step.status === "active" && (
                        <span className="relative flex h-4 w-4 items-center justify-center">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75 animate-ping" />
                          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal-600" />
                        </span>
                      )}
                      {step.status === "pending" && (
                        <HiOutlineClock size={18} className="text-slate-400" />
                      )}
                    </span>
                    <span
                      className={
                        step.status === "pending"
                          ? "text-slate-500 truncate"
                          : "font-medium text-slate-800 truncate"
                      }
                    >
                      {step.label}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      step.status === "done"
                        ? "text-emerald-700"
                        : step.status === "active"
                        ? "text-teal-700"
                        : "text-slate-400"
                    }`}
                  >
                    [{step.tag}]
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Notify Me + Refresh */}
          <form
            onSubmit={handleNotify}
            className="mt-5 flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <HiOutlineMail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (statusMessage) setStatusMessage("");
                }}
                placeholder={
                  savedEmail
                    ? "Enter another email"
                    : "Enter your email for launch alert"
                }
                className="w-full rounded-xl border border-slate-300 pl-10 pr-3 py-2.5 text-sm text-slate-800 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 focus:outline-none transition"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60 transition shrink-0 cursor-pointer"
            >
              {isSubmitting ? "Saving..." : "Notify Me"}
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition shrink-0 cursor-pointer"
            >
              <HiOutlineRefresh
                size={16}
                className={isRefreshing ? "animate-spin text-teal-700" : ""}
              />
              {isRefreshing ? "Checking..." : "Refresh"}
            </button>
          </form>

          {statusMessage && (
            <p className="mt-2 text-xs font-medium text-emerald-700">
              {statusMessage}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="flex flex-wrap items-center gap-1.5">
              <span>Need urgent help?</span>
              <a
                href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
                  supportEmail
                )}&su=${encodeURIComponent(`${siteName} Maintenance Support`)}`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-teal-700 hover:underline"
              >
                Email Admin
              </a>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="font-medium text-slate-600 hover:text-teal-700 underline-offset-2 hover:underline cursor-pointer"
              >
                {copiedEmail ? "Copied!" : supportEmail}
              </button>
            </span>
            {savedEmail && !statusMessage && (
              <span className="text-slate-400 truncate max-w-[240px]">
                Alert set for {savedEmail}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceScreen;