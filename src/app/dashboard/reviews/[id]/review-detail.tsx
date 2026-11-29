"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Clock,
  Zap,
  FileCode,
  AlertTriangle,
  AlertCircle,
  Info,
  Lightbulb,
  CheckCircle2,
  XCircle,
  ThumbsUp,
  ThumbsDown,
  ChevronDown,
  ChevronRight,
  Shield,
  Bug,
  Gauge,
  Palette,
  Brain,
  AlertOctagon,
  TestTube,
  FileText,
  Loader2,
  GitPullRequest,
  GitMerge,
  User,
  Calendar,
  RefreshCw,
  Star,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";
import { BlastRadiusPanel } from "@/components/ui/blast-radius-panel";
import type { BlastRadiusData } from "@/types/blast-radius";
import { TestCoveragePanel } from "@/components/ui/test-coverage-panel";
import type { TestCoverageData } from "@/types/test-coverage";
import { MermaidDiagram } from "@/components/ui/mermaid-diagram";
import { shouldShowSequenceDiagram } from "@/lib/review-display";
import { cn } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
  StatusBadge,
  LoadingState,
  ErrorState,
  InlineAlert,
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
  reviewStatus,
  verdictLabel,
  capitalize,
  type StatusTone,
} from "@/components/ui/app-shell";

interface ReviewIssue {
  file?: string;
  filePath?: string;
  line?: number;
  severity?: string;
  category?: string;
  title?: string;
  description?: string;
  suggestion?: string;
  ruleId?: string;
}

interface ReviewSuggestion {
  title?: string;
  description?: string;
  priority?: string;
}

interface FileAnalyzed {
  path?: string;
  changes?: number;
  additions?: number;
  deletions?: number;
}

interface ReviewData {
  id: string;
  prNumber: number;
  prTitle: string | null;
  prUrl: string;
  prAuthor: string | null;
  status: string;
  queuedAt: string | null;
  startedAt: string | null;
  jobId: string | null;
  summary: string | null;
  issues: ReviewIssue[];
  issuesByFile: Record<string, ReviewIssue[]>;
  issueCount: number;
  severityCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
  suggestions: ReviewSuggestion[];
  filesAnalyzed: FileAnalyzed[];
  recommendation: string | null;
  riskLevel: string | null;
  confidenceScore: number | null;
  confidenceLevel: string | null;
  sequenceDiagram: string | null;
  blastRadius: BlastRadiusData | null;
  testCoverage: TestCoverageData | null;
  docstringSuggestions?: Array<{
    path: string;
    line: number;
    language?: string;
    docstring: string;
    signatureLine: string;
  }>;
  mergeVerdict: "ready" | "needs_changes" | "review" | "pending";
  mergeMessage: string;
  feedback: string | null;
  feedbackComment: string | null;
  feedbackAt: string | null;
  processingTimeMs: number | null;
  tokensUsed: number | null;
  githubCommentId: string | null;
  createdAt: string;
  /** When the PR was last reviewed (latest run); re-reviews keep the first review's createdAt */
  lastReviewedAt?: string | null;
  repository: {
    id: string;
    name: string;
    fullName: string;
  };
  requestedBy: {
    id: string;
    githubUsername: string;
    avatarUrl: string | null;
  } | null;
  assignedTo: {
    id: string;
    githubUsername: string;
    avatarUrl: string | null;
  } | null;
}

interface ReviewDetailProps {
  reviewId: string;
}

/** How often a pending review is refetched */
const POLL_INTERVAL_MS = 10_000;
/** Files listed before "Show all" */
const FILES_PREVIEW_COUNT = 20;

const SEVERITY_CONFIG: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  critical: { icon: AlertOctagon, color: "text-[var(--error-text)]", bg: "bg-[var(--error-subtle)]" },
  high: { icon: AlertTriangle, color: "text-orange-700 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/30" },
  warning: { icon: AlertCircle, color: "text-[var(--warning-text)]", bg: "bg-[var(--warning-subtle)]" },
  medium: { icon: AlertCircle, color: "text-[var(--warning-text)]", bg: "bg-[var(--warning-subtle)]" },
  suggestion: { icon: Lightbulb, color: "text-[var(--primary-text)]", bg: "bg-[var(--primary-subtle)]" },
  low: { icon: Info, color: "text-gray-700 dark:text-gray-300", bg: "bg-gray-100 dark:bg-gray-700/60" },
  info: { icon: Info, color: "text-gray-700 dark:text-gray-300", bg: "bg-gray-100 dark:bg-gray-700/60" },
};

const CATEGORY_CONFIG: Record<string, { icon: LucideIcon; label: string }> = {
  security: { icon: Shield, label: "Security" },
  bug: { icon: Bug, label: "Bug" },
  performance: { icon: Gauge, label: "Performance" },
  style: { icon: Palette, label: "Style" },
  logic: { icon: Brain, label: "Logic" },
  error_handling: { icon: AlertOctagon, label: "Error handling" },
  testing: { icon: TestTube, label: "Testing" },
  documentation: { icon: FileText, label: "Documentation" },
  other: { icon: FileCode, label: "Other" },
};

const STATUS_ICONS: Record<string, LucideIcon> = {
  completed: CheckCircle2,
  failed: XCircle,
  pending: Clock,
};

const VERDICT_STYLES: Record<StatusTone, { box: string; iconBg: string; icon: LucideIcon }> = {
  success: {
    box: "bg-[var(--success-subtle)] border-green-300 dark:border-green-800",
    iconBg: "bg-white/70 dark:bg-gray-900/40 text-[var(--success-text)]",
    icon: GitMerge,
  },
  error: {
    box: "bg-[var(--error-subtle)] border-red-300 dark:border-red-800",
    iconBg: "bg-white/70 dark:bg-gray-900/40 text-[var(--error-text)]",
    icon: XCircle,
  },
  warning: {
    box: "bg-[var(--warning-subtle)] border-amber-300 dark:border-amber-800",
    iconBg: "bg-white/70 dark:bg-gray-900/40 text-[var(--warning-text)]",
    icon: MessageSquare,
  },
  info: {
    box: "bg-[var(--primary-subtle)] border-indigo-300 dark:border-indigo-800",
    iconBg: "bg-white/70 dark:bg-gray-900/40 text-[var(--primary-text)]",
    icon: AlertCircle,
  },
  neutral: {
    box: "bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-700",
    iconBg: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300",
    icon: Clock,
  },
};

const VERDICT_TEXT: Record<StatusTone, string> = {
  success: "text-[var(--success-text)]",
  error: "text-[var(--error-text)]",
  warning: "text-[var(--warning-text)]",
  info: "text-[var(--primary-text)]",
  neutral: "text-gray-800 dark:text-gray-200",
};

/** The API derives mergeVerdict from the stored recommendation; fall back to it when missing */
function recommendationFor(review: ReviewData): string | null {
  if (review.recommendation) return review.recommendation;
  if (review.mergeVerdict === "ready") return "approve";
  if (review.mergeVerdict === "needs_changes") return "request_changes";
  if (review.mergeVerdict === "review") return "comment";
  return null;
}

function riskTone(risk: string): StatusTone {
  if (risk === "critical" || risk === "high") return "error";
  if (risk === "medium") return "warning";
  return "success";
}

function formatMetricNumber(value: number | null | undefined) {
  return typeof value === "number" && value > 0 ? value.toLocaleString() : "-";
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error?.message ?? fallback;
  } catch {
    return fallback;
  }
}

export default function ReviewDetail({ reviewId }: ReviewDetailProps) {
  const [review, setReview] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedFiles, setExpandedFiles] = useState<Set<string>>(new Set());
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [showAllFiles, setShowAllFiles] = useState(false);
  const hasLoadedRef = useRef(false);

  /** silent: refresh in the background without the full-page loader (used while polling) */
  const fetchReview = useCallback(
    async (silent = false) => {
      try {
        if (!silent) {
          setLoading(true);
          setError(null);
        }
        const res = await fetch(`/api/reviews/${reviewId}`);
        const data = await res.json();

        if (!data.success) {
          if (!silent) setError(data.error?.message || "Failed to load review");
          return;
        }

        setReview(data.data);
        // Expand all files by default on first load; keep the reader's choices on refresh
        // (a pending review has no files yet, so wait until a fetch returns some)
        const fileKeys = Object.keys(data.data.issuesByFile ?? {});
        if (!hasLoadedRef.current && fileKeys.length > 0) {
          setExpandedFiles(new Set(fileKeys));
          hasLoadedRef.current = true;
        }
      } catch {
        if (!silent) setError("Failed to load review");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [reviewId]
  );

  useEffect(() => {
    fetchReview();
  }, [fetchReview]);

  // While a review is running, check for the result every few seconds
  const isPending = review?.status === "pending" || review?.status === "processing";
  useEffect(() => {
    if (!isPending) return;
    const timer = setInterval(() => fetchReview(true), POLL_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isPending, fetchReview]);

  const handleFeedback = async (feedback: "helpful" | "not_helpful") => {
    if (!review) return;

    setFeedbackLoading(true);
    setActionError(null);
    try {
      // Clicking the selected feedback again removes it
      if (review.feedback === feedback) {
        const res = await fetch(`/api/reviews/${reviewId}/feedback`, { method: "DELETE" });
        if (!res.ok) {
          setActionError(await readErrorMessage(res, "Could not remove your feedback. Please try again."));
          return;
        }
        setReview({ ...review, feedback: null, feedbackAt: null });
      } else {
        const res = await fetch(`/api/reviews/${reviewId}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ feedback }),
        });
        const data = await res.json().catch(() => null);
        if (!data?.success) {
          setActionError(data?.error?.message || "Could not save your feedback. Please try again.");
          return;
        }
        setReview({ ...review, feedback, feedbackAt: new Date().toISOString() });
      }
    } catch {
      setActionError("Could not save your feedback. Check your connection and try again.");
    } finally {
      setFeedbackLoading(false);
    }
  };

  const toggleFile = (file: string) => {
    const newExpanded = new Set(expandedFiles);
    if (newExpanded.has(file)) {
      newExpanded.delete(file);
    } else {
      newExpanded.add(file);
    }
    setExpandedFiles(newExpanded);
  };

  const handleReview = async () => {
    if (!review) return;

    setReviewLoading(true);
    setActionError(null);
    setActionNotice(null);
    try {
      const res = await fetch(`/api/repos/${review.repository.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prNumber: review.prNumber }),
      });

      const data = await res.json().catch(() => null);
      if (!data?.success) {
        setActionError(data?.error?.message || "Could not start the review. Please try again.");
        return;
      }

      setActionNotice(
        data.data?.skipped
          ? "A review of this pull request is already running. This page updates when it finishes."
          : "Review started. This page updates automatically when it finishes."
      );
      // Polling takes over while the review is pending
      setReview((prev) => (prev ? { ...prev, status: "pending" } : prev));
      setTimeout(() => fetchReview(true), 2000);
    } catch {
      setActionError("Could not start the review. Check your connection and try again.");
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <LoadingState label="Loading review…" className="min-h-[400px]" />
      </PageContainer>
    );
  }

  if (error || !review) {
    return (
      <PageContainer>
        <Link
          href="/dashboard/reviews"
          className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to reviews
        </Link>
        <div className={cardClass}>
          <ErrorState
            title="Could not load this review"
            message={error || "Review not found"}
            onRetry={() => fetchReview()}
          />
        </div>
      </PageContainer>
    );
  }

  const status = reviewStatus(review.status);
  const StatusIcon = STATUS_ICONS[review.status] ?? Clock;
  const verdict = verdictLabel(recommendationFor(review));
  const verdictStyle = VERDICT_STYLES[verdict.tone];
  const VerdictIcon = verdictStyle.icon;
  const sequenceDiagram = shouldShowSequenceDiagram(review.sequenceDiagram) ? review.sequenceDiagram : null;
  const docstrings = review.docstringSuggestions ?? [];
  const files = review.filesAnalyzed ?? [];
  const visibleFiles = showAllFiles ? files : files.slice(0, FILES_PREVIEW_COUNT);

  return (
    <PageContainer>
      <Link
        href="/dashboard/reviews"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to reviews
      </Link>

      <PageHeader
        icon={GitPullRequest}
        title={
          <>
            <span className="text-gray-500 dark:text-gray-400 font-semibold">#{review.prNumber}</span>{" "}
            {review.prTitle || "Pull request"}
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={handleReview}
              disabled={reviewLoading}
              className={cn(primaryButtonClass, "flex-1 sm:flex-none")}
            >
              {reviewLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              {review.status === "pending" ? "Review" : "Re-review"}
            </button>
            <a
              href={review.prUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(secondaryButtonClass, "flex-1 sm:flex-none")}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              View on GitHub
            </a>
          </>
        }
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-sm text-gray-600 dark:text-gray-400">
          <StatusBadge tone={status.tone} icon={StatusIcon}>
            {status.label}
          </StatusBadge>
          <Link
            href={`/dashboard/repos/${review.repository.id}`}
            className="hover:text-[var(--primary-text)] break-all"
          >
            {review.repository.fullName}
          </Link>
          {review.prAuthor && (
            <span className="inline-flex items-center gap-1">
              <User className="h-4 w-4" aria-hidden="true" />
              {review.prAuthor}
            </span>
          )}
          <span
            className="inline-flex items-center gap-1"
            title={`First reviewed ${new Date(review.createdAt).toLocaleString()}`}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Last reviewed {new Date(review.lastReviewedAt ?? review.createdAt).toLocaleDateString()}
          </span>
        </div>
      </PageHeader>

      {(actionError || actionNotice) && (
        <div className="mb-6 space-y-2">
          {actionError && <InlineAlert onDismiss={() => setActionError(null)}>{actionError}</InlineAlert>}
          {actionNotice && (
            <InlineAlert tone="success" onDismiss={() => setActionNotice(null)}>
              {actionNotice}
            </InlineAlert>
          )}
        </div>
      )}

      {isPending && !actionNotice && (
        <div className="mb-6">
          <InlineAlert tone="warning">
            This review is still running. The page checks for results every {POLL_INTERVAL_MS / 1000} seconds.
          </InlineAlert>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className={cn(cardClass, "p-4")}>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total issues</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{review.issueCount}</div>
        </div>
        <div className={cn(cardClass, "p-4")}>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Files analyzed</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{files.length}</div>
        </div>
        <div className={cn(cardClass, "p-4")}>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Processing time</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-gray-400" aria-hidden="true" />
            {review.processingTimeMs ? `${(review.processingTimeMs / 1000).toFixed(1)}s` : "-"}
          </div>
        </div>
        <div className={cn(cardClass, "p-4")}>
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tokens used</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Zap className="h-5 w-5 text-gray-400" aria-hidden="true" />
            {formatMetricNumber(review.tokensUsed)}
          </div>
        </div>
      </div>

      {/* Final verdict (same wording as the GitHub review) */}
      {review.status === "completed" && (
        <div className={cn("rounded-lg p-4 sm:p-5 mb-6 border-2", verdictStyle.box)}>
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={cn("p-2.5 rounded-full shrink-0", verdictStyle.iconBg)}>
                <VerdictIcon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-medium uppercase tracking-wide text-gray-600 dark:text-gray-400">
                  Verdict
                </div>
                <h2 className={cn("text-lg font-semibold", VERDICT_TEXT[verdict.tone])}>{verdict.label}</h2>
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{review.mergeMessage}</p>
              </div>
            </div>
            {(review.riskLevel || review.confidenceScore) && (
              <dl className="grid grid-cols-2 gap-4 sm:flex sm:gap-8 pt-3 lg:pt-0 border-t lg:border-t-0 border-black/10 dark:border-white/10">
                {review.riskLevel && (
                  <div>
                    <dt className="text-xs text-gray-600 dark:text-gray-400 mb-1">Risk level</dt>
                    <dd>
                      <StatusBadge tone={riskTone(review.riskLevel)} className="text-sm px-2.5 py-1">
                        {capitalize(review.riskLevel)}
                      </StatusBadge>
                    </dd>
                  </div>
                )}
                {review.confidenceScore ? (
                  <div>
                    <dt className="text-xs text-gray-600 dark:text-gray-400 mb-1">Confidence</dt>
                    <dd>
                      <div
                        className="flex items-center gap-0.5"
                        role="img"
                        aria-label={`Confidence ${review.confidenceScore} of 5`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            aria-hidden="true"
                            className={cn(
                              "h-5 w-5",
                              star <= review.confidenceScore!
                                ? "text-amber-500 fill-amber-500 dark:text-amber-400 dark:fill-amber-400"
                                : "text-gray-300 dark:text-gray-600"
                            )}
                          />
                        ))}
                      </div>
                      <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                        {review.confidenceScore}/5
                        {review.confidenceLevel && ` · ${capitalize(review.confidenceLevel)}`}
                      </div>
                    </dd>
                  </div>
                ) : null}
              </dl>
            )}
          </div>
        </div>
      )}

      {/* Severity Breakdown */}
      {review.issueCount > 0 && (
        <div className={cn(cardClass, "p-4 mb-6")}>
          <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Issues by severity</h2>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {Object.entries(review.severityCounts)
              .filter(([, count]) => count > 0)
              .map(([severity, count]) => {
                const config = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info!;
                const SevIcon = config.icon;
                return (
                  <div key={severity} className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-lg", config.bg)}>
                    <SevIcon className={cn("h-4 w-4", config.color)} aria-hidden="true" />
                    <span className={cn("text-sm font-medium", config.color)}>
                      {count} {capitalize(severity)}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Summary */}
      {review.summary && (
        <div className={cn(cardClass, "p-4 sm:p-6 mb-6")}>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Summary</h2>
          <div className="text-sm sm:text-base text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">
            {review.summary}
          </div>
        </div>
      )}

      {/* Sequence Diagram */}
      {sequenceDiagram && (
        <div className={cn(cardClass, "p-4 sm:p-6 mb-6")}>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Sequence diagram</h2>
          <MermaidDiagram chart={sequenceDiagram} />
        </div>
      )}

      {review.blastRadius && <BlastRadiusPanel blastRadius={review.blastRadius} />}

      {review.testCoverage && <TestCoveragePanel testCoverage={review.testCoverage} />}

      {/* Docstring Suggestions */}
      {docstrings.length > 0 && (
        <div className={cn(cardClass, "p-4 sm:p-6 mb-6")}>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
            Docstring suggestions ({docstrings.length})
          </h2>
          <div className="space-y-4">
            {docstrings.map((s, idx) => (
              <div
                key={`${s.path}:${s.line}:${idx}`}
                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
              >
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 text-xs text-gray-700 dark:text-gray-300 font-mono break-all">
                  {s.path}:{s.line}
                </div>
                <div className="p-4 bg-white dark:bg-gray-800 overflow-x-auto">
                  <pre className="text-xs font-mono text-gray-800 dark:text-gray-200 whitespace-pre">{s.docstring}</pre>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
            These are also posted as GitHub inline suggestions when possible.
          </p>
        </div>
      )}

      {/* Feedback */}
      {review.status === "completed" && (
        <div className={cn(cardClass, "p-4 mb-6")}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span id="review-feedback-label" className="text-sm text-gray-700 dark:text-gray-300">
              Was this review helpful?
            </span>
            <div className="flex items-center gap-2" role="group" aria-labelledby="review-feedback-label">
              <button
                type="button"
                onClick={() => handleFeedback("helpful")}
                disabled={feedbackLoading}
                aria-pressed={review.feedback === "helpful"}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-60",
                  review.feedback === "helpful"
                    ? "bg-[var(--success-subtle)] text-[var(--success-text)] ring-1 ring-green-300 dark:ring-green-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                )}
              >
                <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                Helpful
              </button>
              <button
                type="button"
                onClick={() => handleFeedback("not_helpful")}
                disabled={feedbackLoading}
                aria-pressed={review.feedback === "not_helpful"}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-60",
                  review.feedback === "not_helpful"
                    ? "bg-[var(--error-subtle)] text-[var(--error-text)] ring-1 ring-red-300 dark:ring-red-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                )}
              >
                <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                Not helpful
              </button>
              {feedbackLoading && (
                <Loader2 className="h-4 w-4 animate-spin text-gray-500 dark:text-gray-400" aria-label="Saving feedback" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Issues by File */}
      {review.issueCount > 0 && (
        <div className={cn(cardClass, "overflow-hidden mb-6")}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Issues found ({review.issueCount})</h2>
          </div>

          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(review.issuesByFile).map(([file, issues], fileIdx) => {
              const expanded = expandedFiles.has(file);
              const panelId = `review-file-issues-${fileIdx}`;
              const count = issues?.length || 0;
              return (
                <div key={file}>
                  <button
                    type="button"
                    onClick={() => toggleFile(file)}
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    className="w-full flex items-start gap-2 sm:gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/40 text-left"
                  >
                    {expanded ? (
                      <ChevronDown className="h-5 w-5 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
                    )}
                    <FileCode className="h-5 w-5 text-gray-500 dark:text-gray-400 shrink-0 hidden sm:block" aria-hidden="true" />
                    <span className="font-medium font-mono text-sm text-gray-900 dark:text-white flex-1 min-w-0 break-all">
                      {file}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400 shrink-0 whitespace-nowrap">
                      {count} {count === 1 ? "issue" : "issues"}
                    </span>
                  </button>

                  {expanded && issues && (
                    <div id={panelId} className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                      {issues.map((issue, idx) => {
                        const sevConfig = SEVERITY_CONFIG[issue.severity || "info"] ?? SEVERITY_CONFIG.info!;
                        const SevIcon = sevConfig.icon;
                        const catConfig = CATEGORY_CONFIG[issue.category || "other"] ?? CATEGORY_CONFIG.other!;
                        const CatIcon = catConfig.icon;

                        return (
                          <div key={idx} className="p-4 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
                            <div className="flex items-start gap-3">
                              <div className={cn("p-1.5 rounded shrink-0", sevConfig.bg)}>
                                <SevIcon className={cn("h-4 w-4", sevConfig.color)} aria-hidden="true" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                                  <span className="font-medium text-gray-900 dark:text-white break-words">
                                    {issue.title || "Issue"}
                                  </span>
                                  {issue.line && (
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Line {issue.line}</span>
                                  )}
                                  <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-xs font-medium", sevConfig.bg, sevConfig.color)}>
                                    {capitalize(issue.severity || "info")}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                                    <CatIcon className="h-3 w-3" aria-hidden="true" />
                                    {catConfig.label}
                                  </span>
                                </div>
                                {issue.description && (
                                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-2 break-words">{issue.description}</p>
                                )}
                                {issue.suggestion && (
                                  <div className="mt-2 p-3 bg-[var(--success-subtle)] border border-green-200 dark:border-green-900/60 rounded-lg">
                                    <div className="flex items-center gap-2 text-[var(--success-text)] text-sm font-medium mb-1">
                                      <Lightbulb className="h-4 w-4" aria-hidden="true" />
                                      Suggestion
                                    </div>
                                    <p className="text-sm text-gray-800 dark:text-gray-200 break-words">{issue.suggestion}</p>
                                  </div>
                                )}
                                {issue.ruleId && (
                                  <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">Rule: {issue.ruleId}</div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* No Issues State */}
      {review.status === "completed" && review.issueCount === 0 && (
        <div
          className={cn(
            "rounded-lg p-6 mb-6 text-center border",
            verdict.tone === "success"
              ? "bg-[var(--success-subtle)] border-green-200 dark:border-green-900/60"
              : "bg-[var(--warning-subtle)] border-amber-200 dark:border-amber-900/60"
          )}
        >
          {verdict.tone === "success" ? (
            <CheckCircle2 className="h-10 w-10 text-[var(--success-text)] mx-auto mb-3" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-10 w-10 text-[var(--warning-text)] mx-auto mb-3" aria-hidden="true" />
          )}
          <h3 className="text-lg font-semibold mb-1 text-gray-900 dark:text-white">No blocking code issues</h3>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            {verdict.tone === "success"
              ? "This pull request looks good."
              : "Review the impact radius and test coverage notes before merging."}
          </p>
        </div>
      )}

      {/* Review Highlights */}
      {review.suggestions && review.suggestions.length > 0 && (
        <div className={cn(cardClass, "overflow-hidden mb-6")}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Highlights ({review.suggestions.length})</h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {review.suggestions.map((suggestion, idx) => (
              <div key={idx} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded bg-[var(--primary-subtle)] shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-[var(--primary-text)]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-1 break-words">
                      {suggestion.title || `Highlight ${idx + 1}`}
                    </h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 break-words">{suggestion.description}</p>
                    {suggestion.priority && (
                      <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                        Priority: {capitalize(suggestion.priority)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Files Analyzed */}
      {files.length > 0 && (
        <div className={cn(cardClass, "overflow-hidden")}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Files analyzed ({files.length})</h2>
          </div>
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {visibleFiles.map((file, idx) => (
              <li key={idx} className="flex items-start gap-3 p-3">
                <FileCode className="h-4 w-4 mt-0.5 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
                <span className="flex-1 min-w-0 text-sm font-mono text-gray-700 dark:text-gray-300 break-all">
                  {file.path || "Unknown file"}
                </span>
                {(file.additions !== undefined || file.deletions !== undefined) && (
                  <span className="text-xs font-mono shrink-0 whitespace-nowrap text-gray-500 dark:text-gray-400">
                    {file.additions !== undefined && (
                      <span className="text-[var(--success-text)]" aria-label={`${file.additions} additions`}>
                        +{file.additions}
                      </span>
                    )}
                    {file.additions !== undefined && file.deletions !== undefined && " / "}
                    {file.deletions !== undefined && (
                      <span className="text-[var(--error-text)]" aria-label={`${file.deletions} deletions`}>
                        -{file.deletions}
                      </span>
                    )}
                  </span>
                )}
              </li>
            ))}
          </ul>
          {files.length > FILES_PREVIEW_COUNT && (
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span>
                Showing {visibleFiles.length} of {files.length} files
              </span>
              <button
                type="button"
                onClick={() => setShowAllFiles((v) => !v)}
                className={cn(secondaryButtonClass, "px-3 py-1.5")}
              >
                {showAllFiles ? "Show fewer" : `Show all ${files.length} files`}
              </button>
            </div>
          )}
        </div>
      )}
    </PageContainer>
  );
}
