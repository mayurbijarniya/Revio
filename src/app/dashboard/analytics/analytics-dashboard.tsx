"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  BarChart3,
  GitPullRequest,
  FolderGit2,
  MessageSquare,
  MessagesSquare,
  FileCode,
  TrendingDown,
  CheckCircle,
  XCircle,
  Clock,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  AlertTriangle,
  AlertOctagon,
  AlertCircle,
  Lightbulb,
  Info,
  Bug,
  Shield,
  Zap,
  FileWarning,
  Download,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import {
  PageContainer,
  PageHeader,
  StatusBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  InlineAlert,
  cardClass,
  primaryButtonClass,
  iconButtonClass,
  indexStatus,
  capitalize,
} from "@/components/ui/app-shell";

interface AnalyticsData {
  overview: {
    totalRepositories: number;
    totalIndexedFiles: number;
    totalReviews: number;
    totalConversations: number;
    totalMessages: number;
  };
  reviews: {
    byStatus: Array<{ status: string; count: number }>;
    byDay: Array<{ date: string; count: number; completed: number; failed: number }>;
    topRepositories: Array<{ name: string; fullName: string; reviewCount: number }>;
    feedback: Array<{ feedback: string; count: number }>;
  };
  conversations: {
    byDay: Array<{ date: string; count: number }>;
  };
  repositories: {
    byIndexStatus: Array<{ status: string; count: number }>;
  };
  codeQuality: {
    totalIssues: number;
    bySeverity: Array<{ severity: string; count: number }>;
    byCategory: Array<{ category: string; count: number }>;
    topFilesWithIssues: Array<{ file: string; count: number }>;
    decliningRepositories: Array<{
      repositoryId: string;
      name: string;
      fullName: string;
      reviewCount: number;
      fromQuality: number;
      toQuality: number;
      deltaQuality: number;
    }>;
    avgIssuesPerReview: number;
  };
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
}

/**
 * The API buckets by calendar day as "YYYY-MM-DD". `new Date("YYYY-MM-DD")` is UTC midnight, which
 * shows as the previous day west of UTC, so build the date from its parts in local time.
 */
function parseDay(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return new Date(value);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

const CHART_CONFIG = {
  completed: { label: "Completed", theme: { light: "#10B981", dark: "#34D399" } },
  failed: { label: "Failed", theme: { light: "#EF4444", dark: "#F87171" } },
} satisfies ChartConfig;

const SEVERITY_STYLES: Record<string, { bar: string; icon: LucideIcon; text: string }> = {
  critical: { bar: "bg-red-500 dark:bg-red-400", icon: AlertOctagon, text: "text-[var(--error-text)]" },
  warning: { bar: "bg-amber-500 dark:bg-amber-400", icon: AlertCircle, text: "text-[var(--warning-text)]" },
  suggestion: { bar: "bg-[#4F46E5] dark:bg-indigo-400", icon: Lightbulb, text: "text-[var(--primary-text)]" },
  info: { bar: "bg-gray-500 dark:bg-gray-400", icon: Info, text: "text-gray-600 dark:text-gray-300" },
};

const STAT_TILES: Array<{
  key: keyof AnalyticsData["overview"];
  label: string;
  icon: LucideIcon;
  iconClass: string;
}> = [
  { key: "totalRepositories", label: "Repositories", icon: FolderGit2, iconClass: "bg-[var(--primary-subtle)] text-[var(--primary-text)]" },
  { key: "totalIndexedFiles", label: "Files indexed", icon: FileCode, iconClass: "bg-[var(--success-subtle)] text-[var(--success-text)]" },
  { key: "totalReviews", label: "PR reviews", icon: GitPullRequest, iconClass: "bg-[var(--warning-subtle)] text-[var(--warning-text)]" },
  { key: "totalConversations", label: "Conversations", icon: MessageSquare, iconClass: "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300" },
  { key: "totalMessages", label: "Messages", icon: MessagesSquare, iconClass: "bg-gray-100 text-gray-700 dark:bg-gray-700/60 dark:text-gray-300" },
];

const sectionTitle = "text-lg font-semibold text-gray-900 dark:text-white";

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [days, setDays] = useState(30);
  const hasDataRef = useRef(false);

  const fetchAnalytics = useCallback(async () => {
    // Keep the current numbers on screen while refreshing or switching the range
    if (hasDataRef.current) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/analytics?days=${days}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
        setLastUpdated(new Date());
        hasDataRef.current = true;
      } else {
        setError(json.error?.message || "Analytics could not be loaded.");
      }
    } catch {
      setError("Analytics could not be loaded. Check your connection and try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [days]);

  const exportToCSV = () => {
    if (!data) return;

    // Build CSV content
    const lines: string[] = [];

    // Overview section
    lines.push("=== OVERVIEW ===");
    lines.push("Metric,Value");
    lines.push(`Repositories,${data.overview.totalRepositories}`);
    lines.push(`Files Indexed,${data.overview.totalIndexedFiles}`);
    lines.push(`PR Reviews,${data.overview.totalReviews}`);
    lines.push(`Conversations,${data.overview.totalConversations}`);
    lines.push(`Messages,${data.overview.totalMessages}`);
    lines.push("");

    // Reviews by status
    lines.push("=== REVIEWS BY STATUS ===");
    lines.push("Status,Count");
    data.reviews.byStatus.forEach(s => lines.push(`${s.status},${s.count}`));
    lines.push("");

    // Reviews by day
    lines.push("=== REVIEWS BY DAY ===");
    lines.push("Date,Total,Completed,Failed");
    data.reviews.byDay.forEach(d => lines.push(`${d.date},${d.count},${d.completed},${d.failed}`));
    lines.push("");

    // Code quality
    lines.push("=== CODE QUALITY ===");
    lines.push(`Total Issues,${data.codeQuality.totalIssues}`);
    lines.push(`Avg Issues Per Review,${data.codeQuality.avgIssuesPerReview}`);
    lines.push("");

    // By severity
    lines.push("=== ISSUES BY SEVERITY ===");
    lines.push("Severity,Count");
    data.codeQuality.bySeverity.forEach(s => lines.push(`${s.severity},${s.count}`));
    lines.push("");

    // By category
    lines.push("=== ISSUES BY CATEGORY ===");
    lines.push("Category,Count");
    data.codeQuality.byCategory.forEach(c => lines.push(`${c.category},${c.count}`));
    lines.push("");

    // Top files with issues
    lines.push("=== TOP FILES WITH ISSUES ===");
    lines.push("File,Issue Count");
    data.codeQuality.topFilesWithIssues.forEach(f => lines.push(`"${f.file}",${f.count}`));
    lines.push("");

    // Top repositories
    lines.push("=== TOP REPOSITORIES ===");
    lines.push("Repository,Review Count");
    data.reviews.topRepositories.forEach(r => lines.push(`${r.fullName},${r.reviewCount}`));

    // Create and download file
    const csvContent = lines.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `revio-analytics-${days}days-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const header = (
    <PageHeader
      icon={BarChart3}
      title="Analytics"
      description="Review metrics and code quality insights"
      actions={
        <>
          <label htmlFor="analytics-range" className="sr-only">
            Date range
          </label>
          <div className="relative">
            <select
              id="analytics-range"
              value={days}
              onChange={(e) => setDays(parseInt(e.target.value))}
              disabled={loading || refreshing}
              className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading || refreshing}
            aria-label="Refresh analytics"
            title="Refresh analytics"
            className={cn(iconButtonClass, "border border-gray-200 dark:border-gray-700")}
          >
            <RefreshCw className={cn("w-5 h-5", refreshing && "animate-spin")} aria-hidden="true" />
          </button>
          <button type="button" onClick={exportToCSV} disabled={!data} className={primaryButtonClass}>
            <Download className="w-4 h-4" aria-hidden="true" />
            Export CSV
          </button>
        </>
      }
    >
      {lastUpdated && (
        <p className="flex items-center gap-1 mt-2 text-xs sm:text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          {refreshing ? "Refreshing…" : `Last updated ${lastUpdated.toLocaleTimeString()}`}
        </p>
      )}
    </PageHeader>
  );

  if (loading && !data) {
    return (
      <PageContainer>
        {header}
        <LoadingState label="Loading analytics…" className="min-h-[400px]" />
      </PageContainer>
    );
  }

  if (!data) {
    return (
      <PageContainer>
        {header}
        <div className={cardClass}>
          <ErrorState title="Analytics could not be loaded" message={error ?? undefined} onRetry={fetchAnalytics} />
        </div>
      </PageContainer>
    );
  }

  const completedReviews = data.reviews.byStatus.find((s) => s.status === "completed")?.count || 0;
  const failedReviews = data.reviews.byStatus.find((s) => s.status === "failed")?.count || 0;
  const pendingReviews = data.reviews.byStatus.find((s) => s.status === "pending")?.count || 0;

  const helpfulFeedback = data.reviews.feedback.find((f) => f.feedback === "helpful")?.count || 0;
  const notHelpfulFeedback = data.reviews.feedback.find((f) => f.feedback === "not_helpful")?.count || 0;
  const totalFeedback = helpfulFeedback + notHelpfulFeedback;
  const helpfulRate = totalFeedback > 0 ? Math.round((helpfulFeedback / totalFeedback) * 100) : 0;
  const successRate =
    data.overview.totalReviews > 0 ? Math.round((completedReviews / data.overview.totalReviews) * 100) : 0;

  const byDay = data.reviews.byDay;
  const firstDay = byDay[0]?.date;
  const lastDay = byDay[byDay.length - 1]?.date;
  const severityMax = Math.max(...data.codeQuality.bySeverity.map((s) => s.count), 1);
  const categoryMax = Math.max(...data.codeQuality.byCategory.map((c) => c.count), 1);

  return (
    <PageContainer>
      {header}

      <div className={cn("space-y-6", refreshing && "opacity-70 transition-opacity")} aria-busy={refreshing}>
        {error && (
          <InlineAlert onDismiss={() => setError(null)}>
            {error} Showing the data from {lastUpdated?.toLocaleTimeString() ?? "the last successful load"}.
          </InlineAlert>
        )}

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          {STAT_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <div key={tile.key} className={cn(cardClass, "p-4 sm:p-5 min-w-0")}>
                <div className="flex items-center gap-2 sm:gap-3 mb-3">
                  <div className={cn("p-2 rounded-lg shrink-0", tile.iconClass)}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 truncate">{tile.label}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                  {data.overview[tile.key].toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Reviews by Status */}
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className={cn(sectionTitle, "mb-4")}>Review status</h2>
            <dl className="space-y-4">
              {[
                { label: "Completed", value: completedReviews, icon: CheckCircle, color: "text-[var(--success-text)]" },
                { label: "Pending", value: pendingReviews, icon: Clock, color: "text-[var(--warning-text)]" },
                { label: "Failed", value: failedReviews, icon: XCircle, color: "text-[var(--error-text)]" },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <Icon className={cn("w-5 h-5", row.color)} aria-hidden="true" />
                      {row.label}
                    </dt>
                    <dd className={cn("text-2xl font-bold", row.color)}>{row.value}</dd>
                  </div>
                );
              })}
            </dl>
            {data.overview.totalReviews > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">Success rate</span>
                  <span className="font-medium text-[var(--success-text)]">{successRate}%</span>
                </div>
                <div
                  className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"
                  role="progressbar"
                  aria-label="Review success rate"
                  aria-valuenow={successRate}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="h-full bg-green-500 dark:bg-green-400 transition-all" style={{ width: `${successRate}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* Review Feedback */}
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className={cn(sectionTitle, "mb-4")}>Review feedback</h2>
            {totalFeedback === 0 ? (
              <EmptyState
                icon={ThumbsUp}
                title="No feedback yet"
                description="Rate reviews with thumbs up or down to see satisfaction here."
                className="py-6"
              />
            ) : (
              <>
                <dl className="space-y-4">
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <ThumbsUp className="w-5 h-5 text-[var(--success-text)]" aria-hidden="true" />
                      Helpful
                    </dt>
                    <dd className="text-2xl font-bold text-[var(--success-text)]">{helpfulFeedback}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <ThumbsDown className="w-5 h-5 text-[var(--error-text)]" aria-hidden="true" />
                      Not helpful
                    </dt>
                    <dd className="text-2xl font-bold text-[var(--error-text)]">{notHelpfulFeedback}</dd>
                  </div>
                </dl>
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Satisfaction rate</span>
                    <span className="font-medium text-[var(--success-text)]">{helpfulRate}%</span>
                  </div>
                  <div
                    className="h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"
                    role="progressbar"
                    aria-label="Review satisfaction rate"
                    aria-valuenow={helpfulRate}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div className="h-full bg-green-500 dark:bg-green-400 transition-all" style={{ width: `${helpfulRate}%` }} />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Repository Index Status */}
          <div className={cn(cardClass, "p-5 sm:p-6 md:col-span-2 lg:col-span-1")}>
            <h2 className={cn(sectionTitle, "mb-4")}>Index status</h2>
            {data.repositories.byIndexStatus.length === 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-400">No repositories connected yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.repositories.byIndexStatus.map((item) => {
                  const s = indexStatus(item.status);
                  return (
                    <li key={item.status} className="flex items-center justify-between gap-3">
                      <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {item.count} {item.count === 1 ? "repository" : "repositories"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Reviews Over Time */}
        <div className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
            <div>
              <h2 className={sectionTitle}>Reviews over time</h2>
              {firstDay && lastDay && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                  {parseDay(firstDay).toLocaleDateString()} – {parseDay(lastDay).toLocaleDateString()}
                </p>
              )}
            </div>
            {/* Legend: line style differs too, so the series aren't told apart by color alone */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 dark:text-gray-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 border-t-2 border-green-500 dark:border-green-400" aria-hidden="true" />
                Completed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-5 border-t-2 border-dashed border-red-500 dark:border-red-400" aria-hidden="true" />
                Failed
              </span>
            </div>
          </div>
          {byDay.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-400 py-12 text-center">No reviews in this period.</p>
          ) : (
            <ChartContainer config={CHART_CONFIG} className="h-[260px] sm:h-[300px] w-full aspect-auto">
              <LineChart accessibilityLayer data={byDay} margin={{ left: 0, right: 12, top: 12, bottom: 4 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(value: string) =>
                    parseDay(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                  }
                  minTickGap={30}
                />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={4} width={32} />
                <ChartTooltip
                  cursor={false}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const date = payload[0]?.payload?.date as string | undefined;
                    return (
                      <div className="rounded-lg border border-border bg-popover text-popover-foreground p-2 shadow-md min-w-[140px]">
                        {date && (
                          <div className="font-semibold mb-2 text-sm">
                            {parseDay(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </div>
                        )}
                        <div className="flex flex-col gap-1">
                          {(["completed", "failed"] as const).map((key) => (
                            <div key={key} className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-1.5">
                                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: `var(--color-${key})` }} />
                                <span className="text-xs text-muted-foreground">{CHART_CONFIG[key].label}</span>
                              </div>
                              <span className="text-xs font-bold font-mono">
                                {payload.find((p) => p.dataKey === key)?.value ?? 0}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  }}
                />
                <Line
                  dataKey="completed"
                  type="monotone"
                  stroke="var(--color-completed)"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "var(--color-completed)" }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  dataKey="failed"
                  type="monotone"
                  stroke="var(--color-failed)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: "var(--color-failed)" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ChartContainer>
          )}
        </div>

        {/* Code Quality Section */}
        <div className={cn(cardClass, "p-5 sm:p-6")}>
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div className="min-w-0">
              <h2 className={cn(sectionTitle, "flex items-center gap-2")}>
                <Bug className="w-5 h-5 text-[var(--error-text)]" aria-hidden="true" />
                Code quality
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {data.codeQuality.totalIssues} issues found across {completedReviews} completed reviews
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{data.codeQuality.avgIssuesPerReview}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">avg issues per review</div>
            </div>
          </div>

          {data.codeQuality.totalIssues === 0 ? (
            <EmptyState icon={CheckCircle} title="No issues found in this period" className="py-6" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">By severity</h3>
                <ul className="space-y-2.5">
                  {data.codeQuality.bySeverity.map((item) => {
                    const style = SEVERITY_STYLES[item.severity] ?? SEVERITY_STYLES.info!;
                    const Icon = style.icon;
                    return (
                      <li key={item.severity} className="flex items-center gap-3">
                        <div className={cn("w-28 shrink-0 text-sm flex items-center gap-1.5", style.text)}>
                          <Icon className="w-4 h-4" aria-hidden="true" />
                          {capitalize(item.severity)}
                        </div>
                        <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden" aria-hidden="true">
                          <div
                            className={cn("h-full rounded-full transition-all", style.bar)}
                            style={{ width: `${(item.count / severityMax) * 100}%` }}
                          />
                        </div>
                        <div className="w-10 text-sm text-right font-medium text-gray-900 dark:text-gray-200">{item.count}</div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">By category (top 5)</h3>
                <ul className="space-y-2.5">
                  {data.codeQuality.byCategory.slice(0, 5).map((item) => {
                    const Icon =
                      item.category === "bug" ? Bug
                        : item.category === "security" ? Shield
                          : item.category === "performance" ? Zap
                            : AlertTriangle;
                    return (
                      <li key={item.category} className="flex items-center gap-3">
                        <div className="w-32 shrink-0 text-sm flex items-center gap-1.5 text-gray-700 dark:text-gray-300 min-w-0">
                          <Icon className="w-4 h-4 shrink-0 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                          <span className="truncate">{capitalize(item.category)}</span>
                        </div>
                        <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden" aria-hidden="true">
                          <div
                            className="h-full bg-[#4F46E5] dark:bg-indigo-400 rounded-full transition-all"
                            style={{ width: `${(item.count / categoryMax) * 100}%` }}
                          />
                        </div>
                        <div className="w-10 text-sm text-right font-medium text-gray-900 dark:text-gray-200">{item.count}</div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Top Files with Issues */}
        {data.codeQuality.topFilesWithIssues.length > 0 && (
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className={cn(sectionTitle, "mb-4 flex items-center gap-2")}>
              <FileWarning className="w-5 h-5 text-[var(--warning-text)]" aria-hidden="true" />
              Files with the most issues
            </h2>
            <ol className="space-y-3">
              {data.codeQuality.topFilesWithIssues.slice(0, 5).map((item, i) => {
                const maxCount = data.codeQuality.topFilesWithIssues[0]?.count || 1;
                return (
                  <li key={item.file} className="flex items-center gap-3">
                    <div className="w-6 shrink-0 text-center text-sm font-medium text-gray-600 dark:text-gray-400">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-mono text-gray-800 dark:text-gray-300 break-all">{item.file}</div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mt-1" aria-hidden="true">
                        <div
                          className="h-full bg-amber-500 dark:bg-amber-400 rounded-full"
                          style={{ width: `${(item.count / maxCount) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="shrink-0 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">{item.count} issues</div>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* Declining Repositories */}
        {data.codeQuality.decliningRepositories.length > 0 && (
          <div className={cn(cardClass, "p-5 sm:p-6")}>
            <h2 className={cn(sectionTitle, "mb-4 flex items-center gap-2")}>
              <TrendingDown className="w-5 h-5 text-[var(--error-text)]" aria-hidden="true" />
              Declining repositories
            </h2>
            <ul className="space-y-3">
              {data.codeQuality.decliningRepositories.map((repo) => (
                <li
                  key={repo.repositoryId}
                  className="flex items-center justify-between gap-4 p-3 rounded-lg bg-[var(--error-subtle)] border border-red-200 dark:border-red-900/60"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/repos/${repo.repositoryId}/insights`}
                      className="font-medium text-gray-900 dark:text-white hover:underline truncate block"
                      title={repo.fullName}
                    >
                      {repo.fullName}
                    </Link>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      {repo.reviewCount} reviews · quality {repo.fromQuality} → {repo.toQuality}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold text-[var(--error-text)]">{repo.deltaQuality}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">quality change</div>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
              Based on first-half vs second-half quality score within the selected period.
            </p>
          </div>
        )}

        {/* Top Repositories */}
        <div className={cn(cardClass, "p-5 sm:p-6")}>
          <h2 className={cn(sectionTitle, "mb-4")}>Top repositories by reviews</h2>
          {data.reviews.topRepositories.length === 0 ? (
            <EmptyState icon={FolderGit2} title="No reviews yet" className="py-6" />
          ) : (
            <ol className="space-y-3">
              {data.reviews.topRepositories.map((repo, i) => {
                const maxCount = data.reviews.topRepositories[0]?.reviewCount || 1;
                return (
                  <li key={repo.fullName} className="flex items-center gap-3 sm:gap-4">
                    <div className="w-6 shrink-0 text-center text-sm font-medium text-gray-600 dark:text-gray-400">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className="font-medium text-gray-900 dark:text-gray-200 truncate" title={repo.fullName}>
                          {repo.fullName}
                        </span>
                        <span className="shrink-0 text-sm text-gray-600 dark:text-gray-400">{repo.reviewCount} reviews</span>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden" aria-hidden="true">
                        <div
                          className="h-full bg-[#4F46E5] dark:bg-indigo-400 rounded-full"
                          style={{ width: `${(repo.reviewCount / maxCount) * 100}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
