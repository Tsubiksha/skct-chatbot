import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

export function LoadingSkeleton({ lines = 3, className = "" }) {
  return (
    <div className={`space-y-2.5 animate-pulse ${className}`} role="status" aria-label="Loading content">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3.5 rounded bg-slate-200/80 ${
            idx === 0 ? "w-3/4" : idx === lines - 1 ? "w-1/2" : "w-full"
          }`}
        />
      ))}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center ${className}`}
    >
      {Icon && (
        <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-skct-primary">
          <Icon size={22} />
        </div>
      )}
      <h3 className="text-base font-bold text-skct-navy">{title}</h3>
      {description && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50/80 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-skct-crimson" />
        <div>
          <div className="font-semibold">{title}</div>
          {message && <p className="mt-0.5 text-xs text-red-800">{message}</p>}
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800 transition hover:bg-red-100"
        >
          <RefreshCw size={13} />
          Retry
        </button>
      )}
    </div>
  );
}

