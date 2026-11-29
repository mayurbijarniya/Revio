import type { ReactNode } from "react";
import { AlertCircle, Loader2, RefreshCw, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Shared building blocks for every dashboard page, so headers, widths, cards, badges and
 * loading/empty/error states look and behave the same in light and dark mode.
 */

/** Standard surface for cards and panels */
export const cardClass =
  "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg";

/** Standard buttons */
export const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#4F46E5] text-white hover:bg-[#4338CA] disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
export const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
export const iconButtonClass =
  "inline-flex items-center justify-center p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors";

const WIDTHS = {
  narrow: "max-w-4xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
} as const;

export function PageContainer({
  children,
  width = "default",
  className,
}: {
  children: ReactNode;
  width?: keyof typeof WIDTHS;
  className?: string;
}) {
  return <div className={cn(WIDTHS[width], "mx-auto px-4 sm:px-6 py-6 sm:py-8", className)}>{children}</div>;
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  actions,
  children,
}: {
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 sm:mb-8">
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[var(--primary-subtle)] flex items-center justify-center shrink-0">
            <Icon className="w-5 h-5 text-[var(--primary-text)]" aria-hidden="true" />
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-words">{title}</h1>
          {description && <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1">{description}</p>}
          {children}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

const TONES: Record<StatusTone, string> = {
  success: "bg-[var(--success-subtle)] text-[var(--success-text)] border-green-200 dark:border-green-900/60",
  warning: "bg-[var(--warning-subtle)] text-[var(--warning-text)] border-amber-200 dark:border-amber-900/60",
  error: "bg-[var(--error-subtle)] text-[var(--error-text)] border-red-200 dark:border-red-900/60",
  info: "bg-[var(--primary-subtle)] text-[var(--primary-text)] border-indigo-200 dark:border-indigo-900/60",
  neutral: "bg-gray-100 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600",
};

export function StatusBadge({
  tone,
  children,
  icon: Icon,
  className,
}: {
  tone: StatusTone;
  children: ReactNode;
  icon?: LucideIcon;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className
      )}
    >
      {Icon && <Icon className="w-3 h-3" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Review job status → label and tone */
export function reviewStatus(status: string | null | undefined): { label: string; tone: StatusTone } {
  switch (status) {
    case "completed":
      return { label: "Completed", tone: "success" };
    case "failed":
      return { label: "Failed", tone: "error" };
    case "processing":
    case "running":
      return { label: "Reviewing", tone: "info" };
    case "pending":
    case "queued":
      return { label: "Pending", tone: "warning" };
    default:
      return { label: capitalize(status ?? "Unknown"), tone: "neutral" };
  }
}

/** Repository index status → label and tone */
export function indexStatus(status: string | null | undefined): { label: string; tone: StatusTone } {
  switch (status) {
    case "indexed":
      return { label: "Indexed", tone: "success" };
    case "indexing":
      return { label: "Indexing", tone: "info" };
    case "pending":
      return { label: "Not indexed", tone: "neutral" };
    case "stale":
      return { label: "Out of date", tone: "warning" };
    case "failed":
      return { label: "Failed", tone: "error" };
    default:
      return { label: capitalize(status ?? "Unknown"), tone: "neutral" };
  }
}

/** Final review recommendation → the same wording as the GitHub review */
export function verdictLabel(recommendation: string | null | undefined): { label: string; tone: StatusTone } {
  switch (recommendation) {
    case "approve":
      return { label: "Ready to merge", tone: "success" };
    case "request_changes":
      return { label: "Changes requested", tone: "error" };
    case "comment":
      return { label: "Comments", tone: "warning" };
    default:
      return { label: "Pending", tone: "neutral" };
  }
}

export function capitalize(value: string): string {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center text-center px-6 py-12", className)}>
      <div className="w-12 h-12 rounded-full bg-[var(--primary-subtle)] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-[var(--primary-text)]" aria-hidden="true" />
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      {description && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cn("flex flex-col items-center text-center px-6 py-12", className)}>
      <div className="w-12 h-12 rounded-full bg-[var(--error-subtle)] flex items-center justify-center mb-4">
        <AlertCircle className="w-6 h-6 text-[var(--error-text)]" aria-hidden="true" />
      </div>
      <h3 className="font-semibold text-gray-900 dark:text-white">{title}</h3>
      {message && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 max-w-sm">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className={cn(secondaryButtonClass, "mt-5")}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}

export function LoadingState({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400", className)}>
      <Loader2 className="w-7 h-7 animate-spin text-[var(--primary-text)]" aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Inline alert for form and action errors */
export function InlineAlert({
  tone = "error",
  children,
  onDismiss,
}: {
  tone?: "error" | "success" | "warning";
  children: ReactNode;
  onDismiss?: () => void;
}) {
  const styles = {
    error: "bg-[var(--error-subtle)] text-[var(--error-text)] border-red-200 dark:border-red-900/60",
    success: "bg-[var(--success-subtle)] text-[var(--success-text)] border-green-200 dark:border-green-900/60",
    warning: "bg-[var(--warning-subtle)] text-[var(--warning-text)] border-amber-200 dark:border-amber-900/60",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex items-start gap-2 px-3 py-2 rounded-lg border text-sm", styles)}>
      <span className="flex-1">{children}</span>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss" className="opacity-70 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  );
}
