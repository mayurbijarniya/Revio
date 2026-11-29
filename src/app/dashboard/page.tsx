import { redirect } from "next/navigation";
import Link from "next/link";
import { FolderGit2, MessageSquare, GitPullRequest, ArrowRight, LayoutDashboard } from "lucide-react";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { cn, formatRelativeTime } from "@/lib/utils";
import {
  PageContainer,
  PageHeader,
  EmptyState,
  StatusBadge,
  cardClass,
  primaryButtonClass,
  reviewStatus,
  verdictLabel,
} from "@/components/ui/app-shell";

interface RecentReview {
  id: string;
  prNumber: number;
  prTitle: string | null;
  prUrl: string | null;
  status: string;
  recommendation: string | null;
  createdAt: Date;
  repository: {
    fullName: string;
  };
}

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Get user stats
  const [user, repoCount, conversationCount, reviewCount] = await Promise.all([
    db.user.findUnique({
      where: { id: session.userId },
      select: { githubUsername: true, plan: true },
    }),
    db.repository.count({
      where: { userId: session.userId },
    }),
    db.conversation.count({
      where: { userId: session.userId },
    }),
    db.prReview.count({
      where: {
        repository: { userId: session.userId },
      },
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  // Get recent activity
  const recentReviews: RecentReview[] = await db.prReview.findMany({
    where: {
      repository: { userId: session.userId },
    },
    select: {
      id: true,
      prNumber: true,
      prTitle: true,
      prUrl: true,
      status: true,
      recommendation: true,
      createdAt: true,
      repository: {
        select: { fullName: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const stats = [
    { href: "/dashboard/repos", label: "Repositories", value: repoCount, icon: FolderGit2 },
    { href: "/dashboard/chat", label: "Conversations", value: conversationCount, icon: MessageSquare },
    { href: "/dashboard/reviews", label: "PR Reviews", value: reviewCount, icon: GitPullRequest },
  ];

  return (
    <PageContainer>
      <PageHeader
        icon={LayoutDashboard}
        title={`Welcome back, ${user.githubUsername}`}
        description="Here's what's happening with your repositories"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-8">
        {stats.map((stat) => (
          <Link
            key={stat.href}
            href={stat.href}
            className={cn(
              cardClass,
              "group p-5 sm:p-6 hover:border-[#4F46E5] dark:hover:border-indigo-500 hover:shadow-md transition-all"
            )}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-11 h-11 rounded-lg bg-[var(--primary-subtle)] flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-[var(--primary-text)]" aria-hidden="true" />
              </div>
              <ArrowRight
                className="w-5 h-5 text-gray-400 group-hover:text-[var(--primary-text)] transition-colors"
                aria-hidden="true"
              />
            </div>
            <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.label}</h2>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <section className={cn(cardClass, "overflow-hidden")} aria-labelledby="recent-reviews-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 id="recent-reviews-heading" className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent PR Reviews
          </h2>
          {recentReviews.length > 0 && (
            <Link
              href="/dashboard/reviews"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--primary-text)] hover:underline"
            >
              View all reviews
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        {recentReviews.length === 0 ? (
          <EmptyState
            icon={GitPullRequest}
            title="No PR reviews yet"
            description="Connect a repository and enable auto-review to automatically analyze pull requests and get AI-powered feedback."
            action={
              <Link href="/dashboard/repos" className={primaryButtonClass}>
                <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                Connect Repository
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-700">
            {recentReviews.map((review) => {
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
                      <div className="flex items-baseline gap-1 min-w-0 font-medium text-gray-900 dark:text-gray-100">
                        <span className="truncate">{review.repository.fullName}</span>
                        <span className="shrink-0 text-gray-500 dark:text-gray-400">#{review.prNumber}</span>
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate mt-0.5">
                        {review.prTitle || "No title"}
                        <span className="hidden sm:inline"> · {formatRelativeTime(review.createdAt)}</span>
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
        )}
      </section>
    </PageContainer>
  );
}
