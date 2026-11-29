"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FolderGit2,
  Lock,
  Globe,
  RefreshCw,
  Loader2,
  AlertCircle,
  CheckCircle,
  Clock,
  GitPullRequest,
  MessageSquare,
  Settings,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Trash2,
  X,
  Plus,
  GitPullRequestDraft,
  User,
} from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CodingStandardsPanel } from "@/components/ui/coding-standards-panel";
import {
  PageContainer,
  EmptyState,
  ErrorState,
  InlineAlert,
  LoadingState,
  StatusBadge,
  cardClass,
  iconButtonClass,
  indexStatus,
  primaryButtonClass,
  reviewStatus,
  secondaryButtonClass,
  verdictLabel,
} from "@/components/ui/app-shell";

interface Repository {
  id: string;
  name: string;
  fullName: string;
  private: boolean;
  defaultBranch: string;
  language: string | null;
  indexStatus: "pending" | "indexing" | "indexed" | "failed" | "stale";
  indexProgress: number;
  indexedAt: Date | null;
  indexError: string | null;
  fileCount: number;
  chunkCount: number;
  autoReview: boolean;
  webhookId: number | null;
  ignoredPaths: string[];
  reviewRules: Record<string, unknown>;
  createdAt: Date;
}

interface IndexedFile {
  id: string;
  filePath: string;
  language: string | null;
  indexedAt: Date;
}

interface PrReview {
  id: string;
  prNumber: number;
  prTitle: string | null;
  prAuthor: string | null;
  prUrl: string | null;
  status: string;
  summary: string | null;
  recommendation?: string | null;
  createdAt: Date;
}

interface OpenPR {
  number: number;
  title: string;
  author: string;
  url: string;
  draft: boolean;
  createdAt: string;
  reviewStatus: string | null;
  lastReviewedAt: string | null;
}

interface CodingStandard {
  id: string;
  source: string;
  filePath: string;
  rulesCount: number;
  enabled: boolean;
  detectedAt: string;
  updatedAt: string;
  parsedRules?: Array<{
    category: string;
    rule: string;
    severity?: "critical" | "warning" | "suggestion";
  }>;
}

interface RepoDetailProps {
  repository: Repository;
  indexedFiles: IndexedFile[];
  prReviews: PrReview[];
  codingStandards?: CodingStandard[];
  counts: {
    indexedFiles: number;
    prReviews: number;
    conversations: number;
  };
}

export function RepoDetail({
  repository,
  indexedFiles,
  prReviews,
  codingStandards = [],
  counts,
}: RepoDetailProps) {
  void indexedFiles; // Kept for future use
  const router = useRouter();
  const [isIndexing, setIsIndexing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [autoReview, setAutoReview] = useState(repository.autoReview);
  const [ignoredPaths, setIgnoredPaths] = useState<string[]>(repository.ignoredPaths || []);
  const [newIgnoredPath, setNewIgnoredPath] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [openPRs, setOpenPRs] = useState<OpenPR[]>([]);
  const [isLoadingPRs, setIsLoadingPRs] = useState(false);
  const [prsError, setPrsError] = useState<string | null>(null);
  const [reviewingPR, setReviewingPR] = useState<number | null>(null);

  const statusIcons = {
    pending: Clock,
    indexing: Loader2,
    indexed: CheckCircle,
    failed: AlertCircle,
    stale: RefreshCw,
  };

  const StatusIcon = statusIcons[repository.indexStatus];
  const repoStatus = indexStatus(repository.indexStatus);
  const indexBusy = isIndexing || repository.indexStatus === "indexing";
  const hasLegacyWebhook = repository.webhookId !== null;

  // Fetch open PRs from GitHub
  const fetchOpenPRs = useCallback(async () => {
    setIsLoadingPRs(true);
    setPrsError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}/review`);
      const data = await res.json();
      if (data.success) {
        setOpenPRs(data.data.pullRequests);
      } else {
        setPrsError(data.error?.message || "Could not load open pull requests from GitHub.");
      }
    } catch {
      setPrsError("Could not load open pull requests from GitHub.");
    } finally {
      setIsLoadingPRs(false);
    }
  }, [repository.id]);

  // Fetch open PRs on mount
  useEffect(() => {
    fetchOpenPRs();
  }, [fetchOpenPRs]);

  useEffect(() => {
    if (
      repository.indexStatus !== "pending" &&
      repository.indexStatus !== "indexing"
    ) {
      return;
    }

    const interval = setInterval(() => {
      router.refresh();
    }, 3000);

    return () => clearInterval(interval);
  }, [repository.indexStatus, router]);

  // Trigger manual PR review
  async function handleReviewPR(prNumber: number) {
    setReviewingPR(prNumber);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prNumber }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.data.skipped) {
          setMessage(data.data.message || "Review already in progress");
        }
        // Refresh the page to show the new review (or updated status)
        router.refresh();
        // Re-fetch open PRs to update review status
        fetchOpenPRs();
      } else {
        setError(data.error?.message || "Failed to trigger PR review");
      }
    } catch {
      setError("Failed to trigger PR review");
    } finally {
      setReviewingPR(null);
    }
  }

  async function handleIndex() {
    setIsIndexing(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}/index`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        router.refresh();
      } else {
        setError(data.error?.message || "Failed to start indexing");
      }
    } catch {
      setError("Failed to start indexing");
    } finally {
      setIsIndexing(false);
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        router.push("/dashboard/repos");
      } else {
        setError(data.error?.message || "Failed to disconnect repository");
        setDeleteDialogOpen(false);
      }
    } catch {
      setError("Failed to disconnect repository");
      setDeleteDialogOpen(false);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleToggleAutoReview() {
    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ autoReview: !autoReview }),
      });
      const data = await res.json();
      if (data.success) {
        setAutoReview(!autoReview);
      } else {
        setError(data.error?.message || "Failed to update settings");
      }
    } catch {
      setError("Failed to update settings");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleAddIgnoredPath() {
    if (!newIgnoredPath.trim()) return;
    const trimmedPath = newIgnoredPath.trim();
    if (ignoredPaths.includes(trimmedPath)) {
      setNewIgnoredPath("");
      return;
    }

    const updatedPaths = [...ignoredPaths, trimmedPath];
    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ignoredPaths: updatedPaths }),
      });
      const data = await res.json();
      if (data.success) {
        setIgnoredPaths(updatedPaths);
        setNewIgnoredPath("");
      } else {
        setError(data.error?.message || "Failed to update settings");
      }
    } catch {
      setError("Failed to update settings");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleRemoveIgnoredPath(pathToRemove: string) {
    const updatedPaths = ignoredPaths.filter((p) => p !== pathToRemove);
    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repository.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ignoredPaths: updatedPaths }),
      });
      const data = await res.json();
      if (data.success) {
        setIgnoredPaths(updatedPaths);
      } else {
        setError(data.error?.message || "Failed to update settings");
      }
    } catch {
      setError("Failed to update settings");
    } finally {
      setIsUpdating(false);
    }
  }

  const settingTileClass =
    "p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-700";
  const linkTileClass = cn(
    settingTileClass,
    "block hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-[var(--primary-subtle)] transition-colors group"
  );

  return (
    <PageContainer>
      {/* Back button */}
      <Link
        href="/dashboard/repos"
        className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to repositories
      </Link>

      {/* Error / info messages */}
      {(error || message) && (
        <div className="mb-6 space-y-2">
          {error && <InlineAlert onDismiss={() => setError(null)}>{error}</InlineAlert>}
          {message && (
            <InlineAlert tone="warning" onDismiss={() => setMessage(null)}>
              {message}
            </InlineAlert>
          )}
        </div>
      )}

      {/* Header */}
      <div className={cn(cardClass, "p-5 sm:p-6 mb-6")}>
        <div className="flex flex-col md:flex-row items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4 min-w-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[var(--primary-subtle)] flex items-center justify-center shrink-0">
              <FolderGit2 className="w-5 h-5 text-[var(--primary-text)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-all">
                  {repository.fullName}
                </h1>
                <span title={repository.private ? "Private repository" : "Public repository"} className="inline-flex">
                  {repository.private ? (
                    <Lock className="w-4 h-4 text-gray-400 flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <Globe className="w-4 h-4 text-gray-400 flex-shrink-0" aria-hidden="true" />
                  )}
                  <span className="sr-only">{repository.private ? "Private repository" : "Public repository"}</span>
                </span>
                <a
                  href={`https://github.com/${repository.fullName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${repository.fullName} on GitHub`}
                  title="Open on GitHub"
                  className={cn(iconButtonClass, "p-1.5")}
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
              <div className="flex items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                {repository.language && <span>{repository.language}</span>}
                <span>Branch: {repository.defaultBranch}</span>
                <StatusBadge tone={repoStatus.tone}>
                  <StatusIcon
                    className={cn("w-3 h-3", repository.indexStatus === "indexing" && "animate-spin")}
                    aria-hidden="true"
                  />
                  {repository.indexStatus === "indexing"
                    ? `Indexing ${repository.indexProgress}%`
                    : repoStatus.label}
                </StatusBadge>
                {repository.indexedAt && repository.indexStatus === "indexed" && (
                  <span suppressHydrationWarning>Indexed {formatRelativeTime(repository.indexedAt)}</span>
                )}
              </div>
              {repository.indexError && (
                <p className="mt-2 text-sm text-[var(--error-text)] break-words">{repository.indexError}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={handleIndex}
              disabled={indexBusy}
              className={cn(
                repository.indexStatus === "indexed" && !indexBusy ? secondaryButtonClass : primaryButtonClass,
                "flex-1 md:flex-none"
              )}
            >
              {indexBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
              {repository.indexStatus === "indexed" ? "Re-index" : "Index Repository"}
            </button>
            <button
              type="button"
              onClick={() => setDeleteDialogOpen(true)}
              disabled={isDeleting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-200 dark:border-red-900/60 bg-[var(--error-subtle)] text-[var(--error-text)] hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50 flex-1 md:flex-none justify-center"
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              )}
              Disconnect
            </button>
          </div>
        </div>

        {/* Stats */}
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          {[
            { label: "Files Indexed", value: repository.fileCount },
            { label: "Code Chunks", value: repository.chunkCount },
            { label: "PR Reviews", value: counts.prReviews },
            { label: "Conversations", value: counts.conversations },
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={cn(
                "text-center stat-item p-2 flex flex-col-reverse",
                index > 0 && "md:border-l border-gray-200 dark:border-gray-700"
              )}
            >
              <dt className="stat-label">{stat.label}</dt>
              <dd className="stat-value">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Open PRs - Manual Review Section */}
      <section className={cn(cardClass, "p-5 sm:p-6 mb-6")} aria-labelledby="open-prs-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2
            id="open-prs-heading"
            className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2"
          >
            <GitPullRequest className="w-5 h-5 text-[var(--primary-text)]" aria-hidden="true" />
            Open Pull Requests
            {openPRs.length > 0 && (
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">({openPRs.length})</span>
            )}
          </h2>
          <button
            type="button"
            onClick={fetchOpenPRs}
            disabled={isLoadingPRs}
            className={cn(secondaryButtonClass, "px-3 py-1.5")}
          >
            <RefreshCw className={cn("w-4 h-4", isLoadingPRs && "animate-spin")} aria-hidden="true" />
            Refresh
          </button>
        </div>

        {isLoadingPRs && openPRs.length === 0 ? (
          <LoadingState label="Loading open pull requests…" className="py-8" />
        ) : prsError ? (
          <ErrorState
            title="Couldn't load pull requests"
            message={prsError}
            onRetry={fetchOpenPRs}
            className="py-8"
          />
        ) : openPRs.length === 0 ? (
          <EmptyState
            icon={GitPullRequest}
            title="No open pull requests"
            description="When someone opens a pull request on this repository, it shows up here so you can review it."
            className="py-8"
          />
        ) : (
          <ul className="space-y-3">
            {openPRs.map((pr) => {
              const prStatus = pr.reviewStatus ? reviewStatus(pr.reviewStatus) : null;
              const inProgress = pr.reviewStatus === "pending";
              const isThisReviewing = reviewingPR === pr.number;
              return (
                <li
                  key={pr.number}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors gap-3"
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0 w-full">
                    <div className="flex-shrink-0 mt-0.5">
                      {pr.draft ? (
                        <GitPullRequestDraft className="w-5 h-5 text-gray-400" aria-hidden="true" />
                      ) : (
                        <GitPullRequest className="w-5 h-5 text-[var(--success-text)]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-gray-900 dark:text-gray-100 hover:text-[var(--primary-text)] truncate"
                          title={`#${pr.number} ${pr.title}`}
                        >
                          #{pr.number} {pr.title}
                        </a>
                        {pr.draft && (
                          <StatusBadge tone="neutral" className="shrink-0">
                            Draft
                          </StatusBadge>
                        )}
                      </div>
                      <div className="flex items-center gap-x-3 gap-y-1 mt-1 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                        <span className="flex items-center gap-1 min-w-0">
                          <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{pr.author}</span>
                        </span>
                        <span>opened {new Date(pr.createdAt).toLocaleDateString()}</span>
                        {prStatus && <StatusBadge tone={prStatus.tone}>Review: {prStatus.label}</StatusBadge>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => handleReviewPR(pr.number)}
                      disabled={isThisReviewing || inProgress}
                      className={cn(primaryButtonClass, "px-3 py-1.5 flex-1 md:flex-none")}
                    >
                      {isThisReviewing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          {inProgress ? "In Progress" : "Reviewing..."}
                        </>
                      ) : inProgress ? (
                        <>
                          <Clock className="w-4 h-4" aria-hidden="true" />
                          In Progress
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" aria-hidden="true" />
                          {pr.reviewStatus === "completed" ? "Re-review" : "Review"}
                        </>
                      )}
                    </button>
                    <a
                      href={pr.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(secondaryButtonClass, "px-3 py-1.5 flex-1 md:flex-none")}
                      aria-label={`View pull request #${pr.number} on GitHub`}
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      GitHub
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Recent reviews */}
      {prReviews.length > 0 && (
        <section className={cn(cardClass, "mb-6 overflow-hidden")} aria-labelledby="recent-reviews-heading">
          <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 id="recent-reviews-heading" className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent reviews
            </h2>
            <Link
              href="/dashboard/reviews"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary-text)] hover:underline"
            >
              View all reviews
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {prReviews.slice(0, 5).map((review) => {
              const status =
                review.status === "completed" && review.recommendation
                  ? verdictLabel(review.recommendation)
                  : reviewStatus(review.status);
              return (
                <li key={review.id}>
                  <Link
                    href={`/dashboard/reviews/${review.id}`}
                    className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900 dark:text-gray-100 truncate">
                        #{review.prNumber} {review.prTitle || "No title"}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate" suppressHydrationWarning>
                        {review.prAuthor ? `${review.prAuthor} · ` : ""}
                        {formatRelativeTime(review.createdAt)}
                      </div>
                    </div>
                    <StatusBadge tone={status.tone} className="shrink-0">
                      {status.label}
                    </StatusBadge>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Settings */}
      <section className={cn(cardClass, "p-5 sm:p-6")} aria-labelledby="review-settings-heading">
        <h2
          id="review-settings-heading"
          className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2"
        >
          <Settings className="w-5 h-5 text-[var(--primary-text)]" aria-hidden="true" />
          Review Settings
        </h2>

        {/* Quick settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Auto Review */}
          <div className={settingTileClass}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span id="auto-review-label" className="font-medium text-sm text-gray-700 dark:text-gray-300">
                Auto Review
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={autoReview}
                aria-labelledby="auto-review-label"
                aria-describedby="auto-review-description"
                onClick={handleToggleAutoReview}
                disabled={isUpdating}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800",
                  autoReview ? "bg-[#4F46E5]" : "bg-gray-300 dark:bg-gray-600"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block h-5 w-5 rounded-full bg-white shadow transition-transform",
                    autoReview ? "translate-x-5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
            <p id="auto-review-description" className="text-xs text-gray-500 dark:text-gray-400">
              {autoReview ? "New and updated PRs are reviewed automatically" : "Only manual reviews from this page"}
            </p>
          </div>

          {/* Webhook Status */}
          <div className={settingTileClass}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-medium text-sm text-gray-700 dark:text-gray-300">Webhook</span>
              {hasLegacyWebhook ? (
                <StatusBadge tone="success">Active</StatusBadge>
              ) : (
                <StatusBadge tone="neutral">Via GitHub App</StatusBadge>
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {hasLegacyWebhook ? (
                "Repository webhook is set up."
              ) : (
                <>
                  Events arrive when Revio Bot is installed on this repo.{" "}
                  <Link href="/dashboard/settings" className="text-[var(--primary-text)] hover:underline">
                    Check in Settings
                  </Link>
                  . Manual reviews always work.
                </>
              )}
            </p>
          </div>

          {/* Custom Rules */}
          <Link href={`/dashboard/repos/${repository.id}/rules`} className={linkTileClass}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm text-gray-700 dark:text-gray-300 group-hover:text-[var(--primary-text)]">
                Custom Rules
              </span>
              <ChevronRight
                className="w-4 h-4 text-gray-400 group-hover:text-[var(--primary-text)]"
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Rules & AI learning</p>
          </Link>

          {/* Insights */}
          <Link href={`/dashboard/repos/${repository.id}/insights`} className={linkTileClass}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-sm text-gray-700 dark:text-gray-300 group-hover:text-[var(--primary-text)]">
                Insights
              </span>
              <ChevronRight
                className="w-4 h-4 text-gray-400 group-hover:text-[var(--primary-text)]"
                aria-hidden="true"
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Quality & trends</p>
          </Link>
        </div>

        {/* Ignored Paths + Coding Standards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Ignored Paths */}
          <div className={settingTileClass}>
            <label
              htmlFor="ignored-path-input"
              className="block font-medium text-sm text-gray-700 dark:text-gray-300 mb-1"
            >
              Ignored Paths
            </label>
            <p id="ignored-path-help" className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Files matching these patterns will be skipped
            </p>
            <div className="flex gap-2 mb-3">
              <input
                id="ignored-path-input"
                type="text"
                value={newIgnoredPath}
                onChange={(e) => setNewIgnoredPath(e.target.value)}
                placeholder="e.g., *.test.ts, docs/*"
                aria-describedby="ignored-path-help"
                className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddIgnoredPath();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddIgnoredPath}
                disabled={isUpdating || !newIgnoredPath.trim()}
                aria-label="Add ignored path"
                title="Add ignored path"
                className={cn(primaryButtonClass, "px-3")}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {ignoredPaths.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Ignored path patterns">
                {ignoredPaths.map((path) => (
                  <li
                    key={path}
                    className="inline-flex items-center gap-1 pl-2 pr-1 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs font-mono break-all"
                  >
                    {path}
                    <button
                      type="button"
                      onClick={() => handleRemoveIgnoredPath(path)}
                      disabled={isUpdating}
                      aria-label={`Remove ignored path ${path}`}
                      className="p-1 rounded text-gray-400 hover:text-[var(--error-text)] hover:bg-[var(--error-subtle)] disabled:opacity-50"
                    >
                      <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-500 dark:text-gray-400 italic">No paths ignored</p>
            )}
          </div>

          {/* Coding Standards */}
          <div className="min-w-0">
            <CodingStandardsPanel repositoryId={repository.id} initialStandards={codingStandards} />
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Link href={`/dashboard/chat?repo=${repository.id}`} className="cta-link">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            Chat with this codebase
          </Link>
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Disconnect Repository"
        message="Are you sure you want to disconnect this repository? This will delete all indexed data and PR reviews."
        confirmText="Disconnect"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </PageContainer>
  );
}
