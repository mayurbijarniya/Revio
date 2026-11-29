"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GitPullRequest,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  FolderGit2,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  RefreshCw,
  Star,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
  StatusBadge,
  EmptyState,
  InlineAlert,
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
  reviewStatus,
} from "@/components/ui/app-shell";

interface Repository {
  id: string;
  name: string;
  fullName: string;
}

interface Review {
  id: string;
  prNumber: number;
  prTitle: string | null;
  prAuthor: string | null;
  prUrl: string | null;
  status: "completed" | "failed" | "pending";
  summary: string | null;
  feedback: "helpful" | "not_helpful" | null;
  confidenceScore: number | null;
  createdAt: Date;
  repository: Repository;
}

interface ReviewsListProps {
  reviews: Review[];
  repositories: Repository[];
  /** Maximum number of reviews the page loads */
  limit: number;
  counts: {
    total: number;
    completed: number;
    failed: number;
    pending: number;
  };
}

type StatusFilter = "all" | "completed" | "failed" | "pending";

/** Reviews rendered per "Show more" step */
const PAGE_SIZE = 20;

const STATUS_ICONS: Record<Review["status"], LucideIcon> = {
  completed: CheckCircle,
  failed: XCircle,
  pending: Clock,
};

const STAT_CARDS: Array<{
  key: StatusFilter;
  label: string;
  icon: LucideIcon;
  valueClass: string;
  activeBorder: string;
  activeIcon: string;
}> = [
  {
    key: "all",
    label: "All reviews",
    icon: GitPullRequest,
    valueClass: "text-gray-900 dark:text-white",
    activeBorder: "ring-[#4F46E5] dark:ring-indigo-400",
    activeIcon: "bg-[var(--primary-subtle)] text-[var(--primary-text)]",
  },
  {
    key: "completed",
    label: "Completed",
    icon: CheckCircle,
    valueClass: "text-[var(--success-text)]",
    activeBorder: "ring-green-500 dark:ring-green-400",
    activeIcon: "bg-[var(--success-subtle)] text-[var(--success-text)]",
  },
  {
    key: "failed",
    label: "Failed",
    icon: XCircle,
    valueClass: "text-[var(--error-text)]",
    activeBorder: "ring-red-500 dark:ring-red-400",
    activeIcon: "bg-[var(--error-subtle)] text-[var(--error-text)]",
  },
  {
    key: "pending",
    label: "Pending",
    icon: Clock,
    valueClass: "text-[var(--warning-text)]",
    activeBorder: "ring-amber-500 dark:ring-amber-400",
    activeIcon: "bg-[var(--warning-subtle)] text-[var(--warning-text)]",
  },
];

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    return data?.error?.message ?? fallback;
  } catch {
    return fallback;
  }
}

function formatDate(date: Date) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ReviewsList({ reviews, repositories, limit, counts }: ReviewsListProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [repoFilter, setRepoFilter] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [feedbackLoading, setFeedbackLoading] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [localFeedback, setLocalFeedback] = useState<
    Record<string, "helpful" | "not_helpful" | null>
  >({});

  function changeStatusFilter(next: StatusFilter) {
    setStatusFilter(next);
    setVisibleCount(PAGE_SIZE);
  }

  function changeRepoFilter(next: string) {
    setRepoFilter(next);
    setVisibleCount(PAGE_SIZE);
  }

  function clearFilters() {
    changeStatusFilter("all");
    changeRepoFilter("all");
  }

  async function handleFeedback(reviewId: string, feedback: "helpful" | "not_helpful") {
    const currentFeedback = localFeedback[reviewId] ?? reviews.find((r) => r.id === reviewId)?.feedback;

    setFeedbackLoading(reviewId);
    setActionError(null);
    try {
      // Clicking the selected feedback again removes it
      if (currentFeedback === feedback) {
        const res = await fetch(`/api/reviews/${reviewId}/feedback`, { method: "DELETE" });
        if (!res.ok) {
          setActionError(await readErrorMessage(res, "Could not remove your feedback. Please try again."));
          return;
        }
        setLocalFeedback((prev) => ({ ...prev, [reviewId]: null }));
      } else {
        const res = await fetch(`/api/reviews/${reviewId}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ feedback }),
        });
        if (!res.ok) {
          setActionError(await readErrorMessage(res, "Could not save your feedback. Please try again."));
          return;
        }
        setLocalFeedback((prev) => ({ ...prev, [reviewId]: feedback }));
      }
    } catch {
      setActionError("Could not save your feedback. Check your connection and try again.");
    } finally {
      setFeedbackLoading(null);
    }
  }

  function getReviewFeedback(review: Review): "helpful" | "not_helpful" | null {
    if (review.id in localFeedback) {
      return localFeedback[review.id] ?? null;
    }
    return review.feedback;
  }

  async function handleReview(review: Review) {
    setReviewLoading(review.id);
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/repos/${review.repository.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prNumber: review.prNumber }),
      });
      if (!res.ok) {
        setActionError(
          await readErrorMessage(res, `Could not start a review for #${review.prNumber}. Please try again.`)
        );
        return;
      }
      setActionSuccess(`Review started for #${review.prNumber}. Results appear here when it finishes.`);
      router.refresh();
    } catch {
      setActionError(`Could not start a review for #${review.prNumber}. Check your connection and try again.`);
    } finally {
      setReviewLoading(null);
    }
  }

  const filteredReviews = reviews.filter((review) => {
    if (statusFilter !== "all" && review.status !== statusFilter) return false;
    if (repoFilter !== "all" && review.repository.id !== repoFilter) return false;
    return true;
  });
  const visibleReviews = filteredReviews.slice(0, visibleCount);
  const hasFilters = statusFilter !== "all" || repoFilter !== "all";
  const isCapped = counts.total > reviews.length && reviews.length >= limit;
  const countFor = (key: StatusFilter) => (key === "all" ? counts.total : counts[key]);

  return (
    <PageContainer>
      <PageHeader
        icon={GitPullRequest}
        title="PR Reviews"
        description="Automated code reviews across your repositories"
      />

      {/* Status cards double as the status filter */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4" role="group" aria-label="Filter by status">
        {STAT_CARDS.map((card) => {
          const active = statusFilter === card.key;
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => changeStatusFilter(card.key)}
              aria-pressed={active}
              className={cn(
                cardClass,
                "p-4 sm:p-5 text-left transition-colors",
                active
                  ? cn("ring-2 border-transparent dark:border-transparent shadow-sm", card.activeBorder)
                  : "hover:border-gray-300 dark:hover:border-gray-600"
              )}
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center mb-2",
                  active ? card.activeIcon : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"
                )}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className={cn("text-2xl font-bold", card.valueClass)}>{countFor(card.key)}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">{card.label}</div>
            </button>
          );
        })}
      </div>

      {/* Repository filter */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-4">
        <div className="sm:w-80">
          <label htmlFor="review-repo-filter" className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
            Repository
          </label>
          <div className="relative">
            <select
              id="review-repo-filter"
              value={repoFilter}
              onChange={(e) => changeRepoFilter(e.target.value)}
              className="w-full px-3 py-2 pr-8 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 appearance-none focus:outline-none focus:ring-2 focus:ring-[#4F46E5] text-sm text-gray-900 dark:text-white"
            >
              <option value="all">All repositories</option>
              {repositories.map((repo) => (
                <option key={repo.id} value={repo.id}>
                  {repo.fullName}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="self-start sm:self-auto text-sm font-medium text-[var(--primary-text)] hover:underline py-2"
          >
            Clear filters
          </button>
        )}
      </div>

      {(actionError || actionSuccess) && (
        <div className="mb-4 space-y-2">
          {actionError && <InlineAlert onDismiss={() => setActionError(null)}>{actionError}</InlineAlert>}
          {actionSuccess && (
            <InlineAlert tone="success" onDismiss={() => setActionSuccess(null)}>
              {actionSuccess}
            </InlineAlert>
          )}
        </div>
      )}

      {/* Reviews list */}
      <div className={cn(cardClass, "overflow-hidden")}>
        {filteredReviews.length === 0 ? (
          reviews.length === 0 ? (
            <EmptyState
              icon={GitPullRequest}
              title="No PR reviews yet"
              description="Connect a repository and enable auto-review to analyze pull requests automatically, or start a review from a repository page."
              action={
                <Link href="/dashboard/repos" className={primaryButtonClass}>
                  <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                  Connect repository
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={GitPullRequest}
              title="No reviews match these filters"
              description={
                isCapped
                  ? `Only the latest ${limit} reviews are listed, so older matches may not appear.`
                  : "Try a different status or repository."
              }
              action={
                <button type="button" onClick={clearFilters} className={secondaryButtonClass}>
                  Clear filters
                </button>
              }
            />
          )
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {visibleReviews.map((review) => {
              const status = reviewStatus(review.status);
              const StatusIcon = STATUS_ICONS[review.status] ?? Clock;
              const feedback = getReviewFeedback(review);
              const title = review.prTitle || `Pull request #${review.prNumber}`;

              return (
                <li key={review.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/40 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 md:gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                        <Link
                          href={`/dashboard/repos/${review.repository.id}`}
                          className="text-sm text-gray-600 dark:text-gray-400 hover:text-[var(--primary-text)] break-all"
                        >
                          {review.repository.fullName}
                        </Link>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">#{review.prNumber}</span>
                        <StatusBadge tone={status.tone} icon={StatusIcon}>
                          {status.label}
                        </StatusBadge>
                      </div>
                      <Link
                        href={`/dashboard/reviews/${review.id}`}
                        className="block font-medium text-gray-900 dark:text-white truncate hover:text-[var(--primary-text)] transition-colors text-base"
                        title={title}
                      >
                        {title}
                      </Link>
                      {review.summary && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">{review.summary}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-600 dark:text-gray-400">
                        {review.prAuthor && <span>by {review.prAuthor}</span>}
                        <span>{formatDate(review.createdAt)}</span>
                        {review.status === "completed" && review.confidenceScore ? (
                          <span
                            className="inline-flex items-center gap-1"
                            role="img"
                            aria-label={`Confidence ${review.confidenceScore} of 5`}
                            title={`Confidence ${review.confidenceScore} of 5`}
                          >
                            <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={cn(
                                    "w-3.5 h-3.5",
                                    star <= review.confidenceScore!
                                      ? "text-amber-500 fill-amber-500 dark:text-amber-400 dark:fill-amber-400"
                                      : "text-gray-300 dark:text-gray-600"
                                  )}
                                />
                              ))}
                            </span>
                            <span aria-hidden="true">{review.confidenceScore}/5</span>
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 md:justify-end md:shrink-0">
                      {review.status === "completed" && (
                        <div className="flex items-center gap-1 mr-1" role="group" aria-label="Was this review helpful?">
                          {feedbackLoading === review.id ? (
                            <Loader2 className="w-4 h-4 m-1.5 animate-spin text-gray-500 dark:text-gray-400" aria-label="Saving feedback" />
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleFeedback(review.id, "helpful")}
                                aria-label="Mark review as helpful"
                                aria-pressed={feedback === "helpful"}
                                title="Helpful"
                                className={cn(
                                  "p-1.5 rounded-lg transition-colors",
                                  feedback === "helpful"
                                    ? "bg-[var(--success-subtle)] text-[var(--success-text)]"
                                    : "text-gray-500 dark:text-gray-400 hover:text-[var(--success-text)] hover:bg-gray-100 dark:hover:bg-gray-700"
                                )}
                              >
                                <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleFeedback(review.id, "not_helpful")}
                                aria-label="Mark review as not helpful"
                                aria-pressed={feedback === "not_helpful"}
                                title="Not helpful"
                                className={cn(
                                  "p-1.5 rounded-lg transition-colors",
                                  feedback === "not_helpful"
                                    ? "bg-[var(--error-subtle)] text-[var(--error-text)]"
                                    : "text-gray-500 dark:text-gray-400 hover:text-[var(--error-text)] hover:bg-gray-100 dark:hover:bg-gray-700"
                                )}
                              >
                                <ThumbsDown className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReview(review)}
                        disabled={reviewLoading === review.id}
                        className={cn(primaryButtonClass, "px-3 py-1.5 flex-1 md:flex-none")}
                      >
                        {reviewLoading === review.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <RefreshCw className="w-4 h-4" aria-hidden="true" />
                        )}
                        {review.status === "pending" ? "Review" : "Re-review"}
                      </button>
                      <Link
                        href={`/dashboard/reviews/${review.id}`}
                        className={cn(secondaryButtonClass, "px-3 py-1.5 flex-1 md:flex-none")}
                      >
                        View details
                      </Link>
                      {review.prUrl && (
                        <a
                          href={review.prUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(secondaryButtonClass, "px-3 py-1.5 flex-1 md:flex-none")}
                        >
                          <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {filteredReviews.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/60 text-sm text-gray-600 dark:text-gray-400">
            <span>
              Showing {visibleReviews.length} of {filteredReviews.length}{" "}
              {hasFilters ? "matching " : ""}
              {filteredReviews.length === 1 ? "review" : "reviews"}
              {isCapped && ` (from the latest ${limit} of ${counts.total})`}
            </span>
            {visibleReviews.length < filteredReviews.length && (
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className={cn(secondaryButtonClass, "px-3 py-1.5")}
              >
                Show more
              </button>
            )}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
