"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  ChevronDown,
  FileWarning,
  LineChart as LineChartIcon,
  RefreshCw,
  Shield,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import {
  PageContainer,
  PageHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
  indexStatus,
  secondaryButtonClass,
} from "@/components/ui/app-shell";

interface RepoInsightsData {
  repository: {
    id: string;
    name: string;
    fullName: string;
    indexStatus: string;
    fileCount: number;
    chunkCount: number;
    lastIndexed: string | null;
  };
  period: { days: number; startDate: string };
  quality: {
    totalReviews: number;
    completedReviews: number;
    totalIssues: number;
    avgIssuesPerReview: number;
    qualityScore: number;
    severityBreakdown: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
  };
  hotspots: Array<{ file: string; issues: number; critical: number }>;
  trends: Array<{ date: string; reviews: number; issues: number; avgQuality: number }>;
  security: {
    totalIssues: number;
    criticalIssues: number;
    securityScore: number;
    categories: Array<{ category: string; count: number }>;
  };
}

const cardSurface = "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700";

function formatShortDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function TrendTooltip({
  active,
  payload,
  label,
  color,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number | string | ReadonlyArray<number | string>; payload?: { date?: string } }>;
  label: string;
  color: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0];
  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-2 shadow-sm min-w-[140px]">
      <div className="font-semibold text-gray-700 dark:text-gray-200 mb-2 text-sm">
        {point?.payload?.date
          ? new Date(point.payload.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : ""}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        </div>
        <span className="text-xs font-bold font-mono text-gray-900 dark:text-white">{String(point?.value ?? "")}</span>
      </div>
    </div>
  );
}

export default function RepoInsights({
  repoId,
  repoFullName,
}: {
  repoId: string;
  repoName: string;
  repoFullName: string;
}) {
  const [data, setData] = useState<RepoInsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repoId}/insights?days=${days}`);
      const json = await res.json();
      if (!json.success) {
        setError(json.error?.message || "Failed to load insights");
        setData(null);
        return;
      }
      setData(json.data);
    } catch (e) {
      console.error("Failed to fetch insights:", e);
      setError("Failed to load insights");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [repoId, days]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  // Days without reviews carry a placeholder quality of 100, so only days that had reviews
  // are used for the quality line and the period change.
  const reviewedDays = useMemo(
    () => (data ? [...data.trends].filter((t) => t.reviews > 0).sort((a, b) => a.date.localeCompare(b.date)) : []),
    [data]
  );
  const issueTrend = useMemo(
    () => (data ? [...data.trends].sort((a, b) => a.date.localeCompare(b.date)) : []),
    [data]
  );

  const trendDelta = useMemo(() => {
    if (reviewedDays.length < 2) return null;
    const first = reviewedDays[0];
    const last = reviewedDays[reviewedDays.length - 1];
    if (!first || !last) return null;
    return { from: first.avgQuality, to: last.avgQuality, delta: last.avgQuality - first.avgQuality };
  }, [reviewedDays]);

  const trendUp = trendDelta ? trendDelta.delta >= 0 : true;
  const hasTrendData = reviewedDays.length > 0;

  const backLink = (
    <Link
      href={`/dashboard/repos/${repoId}`}
      className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-4 transition-colors"
    >
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Back to repository
    </Link>
  );

  const controls = (
    <>
      <div className="relative">
        <label htmlFor="insights-period" className="sr-only">
          Time period
        </label>
        <select
          id="insights-period"
          value={days}
          onChange={(e) => setDays(parseInt(e.target.value, 10))}
          className="appearance-none pl-3 pr-8 py-2 text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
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
        onClick={fetchInsights}
        disabled={loading}
        className={secondaryButtonClass}
        aria-label={loading ? "Refreshing insights" : "Refresh insights"}
      >
        <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} aria-hidden="true" />
        Refresh
      </button>
    </>
  );

  const header = (
    <PageHeader
      icon={BarChart3}
      title="Repository Insights"
      description={<span className="font-mono text-sm break-all">{repoFullName}</span>}
      actions={controls}
    >
      {data && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <StatusBadge tone={indexStatus(data.repository.indexStatus).tone}>
            {indexStatus(data.repository.indexStatus).label}
          </StatusBadge>
          <span>{data.repository.fileCount} files indexed</span>
          <span aria-hidden="true">·</span>
          <span>
            {data.quality.completedReviews} completed review{data.quality.completedReviews === 1 ? "" : "s"} in the
            last {days} days
          </span>
        </div>
      )}
    </PageHeader>
  );

  // First load: nothing to show yet
  if (!data) {
    return (
      <PageContainer>
        {backLink}
        {header}
        {loading ? (
          <LoadingState label="Loading insights…" />
        ) : (
          <ErrorState title="Couldn't load insights" message={error || "No insights available"} onRetry={fetchInsights} />
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {backLink}
      {header}

      <div className={cn("space-y-6", loading && "opacity-60 transition-opacity")} aria-busy={loading}>
        {error && (
          <ErrorState title="Couldn't refresh insights" message={error} onRetry={fetchInsights} className="py-6" />
        )}

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className={cardSurface}>
            <CardHeader>
              <CardTitle>Quality Score</CardTitle>
              <CardDescription>0–100, based on issues per review</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">{data.quality.qualityScore}</div>
              {trendDelta && (
                <div
                  className={cn(
                    "mt-2 inline-flex items-center gap-1 text-sm",
                    trendUp ? "text-[var(--success-text)]" : "text-[var(--error-text)]"
                  )}
                >
                  {trendUp ? (
                    <TrendingUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="w-4 h-4" aria-hidden="true" />
                  )}
                  {trendDelta.delta === 0
                    ? "No change over this period"
                    : `${trendUp ? "Up" : "Down"} ${Math.abs(trendDelta.delta)} points (${trendDelta.from} to ${trendDelta.to})`}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className={cardSurface}>
            <CardHeader>
              <CardTitle>Total Issues</CardTitle>
              <CardDescription>Across completed reviews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">{data.quality.totalIssues}</div>
              <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Average {data.quality.avgIssuesPerReview} per review
              </div>
            </CardContent>
          </Card>

          <Card className={cardSurface}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-4 h-4" aria-hidden="true" />
                Security Score
              </CardTitle>
              <CardDescription>From security-category issues</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900 dark:text-white">{data.security.securityScore}</div>
              <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {data.security.criticalIssues} critical or high · {data.security.totalIssues} total
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trend Charts */}
        {!hasTrendData ? (
          <Card className={cardSurface}>
            <EmptyState
              icon={LineChartIcon}
              title="No reviews in this period"
              description="Quality and issue trends appear once pull requests in this repository have been reviewed. Try a longer time period."
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className={cardSurface}>
              <CardHeader>
                <CardTitle>Quality Trend</CardTitle>
                <CardDescription>Average quality score on days with reviews</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{ avgQuality: { label: "Quality", color: "#4F46E5" } }}
                  className="h-[260px] sm:h-[300px] w-full"
                >
                  <LineChart accessibilityLayer data={reviewedDays} margin={{ left: 12, right: 12, top: 20, bottom: 5 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.5} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={formatShortDate}
                      minTickGap={30}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={({ active, payload }) => (
                        <TrendTooltip active={active} payload={payload} label="Quality" color="#4F46E5" />
                      )}
                    />
                    <Line
                      dataKey="avgQuality"
                      type="monotone"
                      stroke="var(--color-avgQuality)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "var(--color-avgQuality)" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className={cardSurface}>
              <CardHeader>
                <CardTitle>Issues Trend</CardTitle>
                <CardDescription>Total issues found by day</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{ issues: { label: "Issues", color: "#EF4444" } }}
                  className="h-[260px] sm:h-[300px] w-full"
                >
                  <LineChart accessibilityLayer data={issueTrend} margin={{ left: 12, right: 12, top: 20, bottom: 5 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.5} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={formatShortDate}
                      minTickGap={30}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={({ active, payload }) => (
                        <TrendTooltip active={active} payload={payload} label="Issues" color="#EF4444" />
                      )}
                    />
                    <Line
                      dataKey="issues"
                      type="monotone"
                      stroke="var(--color-issues)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: "var(--color-issues)" }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Hotspots */}
        <Card className={cardSurface}>
          <CardHeader>
            <CardTitle>Hotspots</CardTitle>
            <CardDescription>Files with the most issues</CardDescription>
          </CardHeader>
          <CardContent>
            {data.hotspots.length === 0 ? (
              <EmptyState
                icon={FileWarning}
                title="No hotspots yet"
                description="Files that collect the most review issues will be listed here."
                className="py-6"
              />
            ) : (
              <ol className="space-y-2">
                {data.hotspots.slice(0, 10).map((h) => (
                  <li
                    key={h.file}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono text-gray-800 dark:text-gray-200 break-all">{h.file}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{h.critical} critical or high</div>
                    </div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white shrink-0">
                      {h.issues}
                      <span className="sr-only"> issues</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
