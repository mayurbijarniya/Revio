"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  RefreshCw,
  EyeOff,
  Eye,
  Plus,
  Check,
  X,
  Sparkles,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IssueCategories } from "@/types/review";
import {
  ErrorState,
  InlineAlert,
  LoadingState,
  StatusBadge,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/app-shell";

const SOURCE_LABELS: Record<string, string> = {
  auto_adoption: "Learned: this kind of suggestion is rarely acted on",
  auto_feedback: "Learned from thumbs-down feedback on reviews",
  bot_ignore: "Added from an @revio-bot ignore comment",
  manual: "Added manually",
};

function humanize(value: string | undefined) {
  if (!value) return "";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function suppressionLabel(s: SuppressedPattern) {
  if (s.type === "category") return `All ${humanize(s.category).toLowerCase()} issues`;
  if (s.type === "issueType") return `Issue type: ${humanize(s.issueType)}`;
  return `Issues mentioning "${s.pattern}"`;
}

const fieldClass =
  "w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]";
const subCardClass = "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg";

type SuppressedPattern = {
  id: string;
  type: "category" | "issueType" | "text";
  category?: string;
  issueType?: string;
  pattern?: string;
  reason?: string;
  source?: string;
  enabled?: boolean;
  count?: number;
  createdAt?: string;
  updatedAt?: string;
};

type SuggestedRule = {
  id: string;
  rule: {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    pattern?: string;
    category: string;
    severity: string;
    message: string;
  };
  source: string;
  confidence: number;
  frequency: number;
  examples: string[];
  status: "suggested" | "dismissed" | "adopted";
  createdAt?: string;
  updatedAt?: string;
};

type LearningState = {
  repository: { id: string; fullName: string; organizationId: string | null };
  repoLearning: {
    id: string;
    suppressedPatterns: SuppressedPattern[];
    customRuleSuggestions: SuggestedRule[];
    feedbackStats: Record<string, { helpful: number; notHelpful: number }>;
    adoptionRates: Record<string, unknown>;
    updatedAt: string;
  };
  orgLearning: null | {
    id: string;
    suppressedPatterns: SuppressedPattern[];
    customRuleSuggestions: SuggestedRule[];
    feedbackStats: Record<string, { helpful: number; notHelpful: number }>;
    adoptionRates: Record<string, unknown>;
    updatedAt: string;
  };
  effective: {
    suppressedCategories: string[];
    suppressedIssueTypes: string[];
    suppressedText: string[];
  };
};

export function LearningPanel({ repositoryId }: { repositoryId: string }) {
  const router = useRouter();
  const [state, setState] = useState<LearningState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newPattern, setNewPattern] = useState("");
  const [newCategory, setNewCategory] = useState<(typeof IssueCategories)[number]>("style");

  const repoSuggestions = useMemo(
    () => state?.repoLearning.customRuleSuggestions?.filter((s) => s.status === "suggested") ?? [],
    [state]
  );
  const orgSuggestions = useMemo(
    () => state?.orgLearning?.customRuleSuggestions?.filter((s) => s.status === "suggested") ?? [],
    [state]
  );

  const fetchState = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`);
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to load learning state");
      setState(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load learning state");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repositoryId]);

  const triggerRefresh = async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning/refresh`, { method: "POST" });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to refresh learning");
      // Give background job a moment, then reload state.
      setTimeout(() => {
        void fetchState();
      }, 1500);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refresh learning");
    } finally {
      setRefreshing(false);
    }
  };

  const toggleSuppression = async (suppressionId: string, enabled: boolean) => {
    setSavingId(suppressionId);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_suppression",
          suppressionId,
          enabled,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to update suppression");
      await fetchState();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update suppression");
    } finally {
      setSavingId(null);
    }
  };

  const addCategorySuppression = async () => {
    setSavingId("add_category");
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_suppression",
          type: "category",
          category: newCategory,
          reason: "Manually suppressed category",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to add suppression");
      await fetchState();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add suppression");
    } finally {
      setSavingId(null);
    }
  };

  const addTextSuppression = async () => {
    const pattern = newPattern.trim();
    if (!pattern) return;
    setSavingId("add_text");
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_suppression",
          type: "text",
          pattern,
          reason: "Manually suppressed pattern",
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to add suppression");
      setNewPattern("");
      await fetchState();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to add suppression");
    } finally {
      setSavingId(null);
    }
  };

  const dismissSuggestion = async (suggestionId: string) => {
    setSavingId(suggestionId);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dismiss_rule_suggestion", suggestionId }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to dismiss suggestion");
      await fetchState();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to dismiss suggestion");
    } finally {
      setSavingId(null);
    }
  };

  const acceptSuggestion = async (suggestionId: string) => {
    setSavingId(suggestionId);
    setError(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/learning`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept_rule_suggestion", suggestionId }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error?.message || "Failed to accept suggestion");
      await fetchState();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to accept suggestion");
    } finally {
      setSavingId(null);
    }
  };

  if (loading && !state) {
    return <LoadingState label="Loading learning data…" className="py-8" />;
  }

  if (!state) {
    return (
      <ErrorState
        title="Couldn't load learning data"
        message={error || "Failed to load learning state."}
        onRetry={() => void fetchState()}
        className="py-8"
      />
    );
  }

  // Show disabled suppressions too (muted) so they can be turned back on
  const repoSuppressions = state.repoLearning.suppressedPatterns ?? [];
  const activeSuppressionCount = repoSuppressions.filter((p) => p.enabled !== false).length;
  const hasEffective =
    state.effective.suppressedCategories.length > 0 ||
    state.effective.suppressedIssueTypes.length > 0 ||
    state.effective.suppressedText.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Learning & Memory</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Revio learns which kinds of issues your team ignores and suggests rules from comments people leave on pull
            requests.
          </p>
        </div>
        <button
          type="button"
          onClick={triggerRefresh}
          disabled={refreshing}
          className={cn(secondaryButtonClass, "px-3 py-1.5 shrink-0")}
        >
          <RefreshCw className={cn("w-4 h-4", (refreshing || loading) && "animate-spin")} aria-hidden="true" />
          {refreshing ? "Analyzing…" : "Analyze recent PRs"}
        </button>
      </div>

      {error && <InlineAlert onDismiss={() => setError(null)}>{error}</InlineAlert>}

      {/* Effective summary */}
      <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg">
        <h3 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Hidden from new reviews</h3>
        {!hasEffective ? (
          <p className="text-xs text-gray-500 dark:text-gray-400">Nothing is hidden yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {state.effective.suppressedCategories.map((c) => (
              <li key={`c-${c}`}>
                <StatusBadge tone="neutral">{humanize(c)} issues</StatusBadge>
              </li>
            ))}
            {state.effective.suppressedIssueTypes.slice(0, 6).map((t) => (
              <li key={`i-${t}`}>
                <StatusBadge tone="neutral">{humanize(t)}</StatusBadge>
              </li>
            ))}
            {state.effective.suppressedText.slice(0, 6).map((p) => (
              <li key={`t-${p}`}>
                <StatusBadge tone="neutral" className="whitespace-normal break-all">
                  Mentions &quot;{p}&quot;
                </StatusBadge>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Security issues and critical bugs are always reported.
        </p>
      </div>

      {/* Manual suppressions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={cn(subCardClass, "p-4")}>
          <label htmlFor={`suppress-category-${repositoryId}`} className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
            Hide a category
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <select
                id={`suppress-category-${repositoryId}`}
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as (typeof IssueCategories)[number])}
                className={cn(fieldClass, "appearance-none pr-9")}
              >
                {IssueCategories.map((c) => (
                  <option key={c} value={c}>
                    {humanize(c)}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                aria-hidden="true"
              />
            </div>
            <button
              type="button"
              onClick={addCategorySuppression}
              disabled={savingId === "add_category"}
              className={cn(primaryButtonClass, "px-3")}
            >
              {savingId === "add_category" ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4" aria-hidden="true" />
              )}
              Add
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Applies to future reviews unless a real bug or security risk is found.
          </p>
        </div>

        <div className={cn(subCardClass, "p-4")}>
          <label htmlFor={`suppress-text-${repositoryId}`} className="block text-sm font-medium text-gray-900 dark:text-white mb-3">
            Hide issues mentioning a phrase
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`suppress-text-${repositoryId}`}
              value={newPattern}
              onChange={(e) => setNewPattern(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void addTextSuppression();
                }
              }}
              placeholder='e.g. "naming nitpick"'
              className={cn(fieldClass, "flex-1 min-w-0")}
            />
            <button
              type="button"
              onClick={addTextSuppression}
              disabled={savingId === "add_text" || !newPattern.trim()}
              className={cn(primaryButtonClass, "px-3")}
            >
              {savingId === "add_text" ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4" aria-hidden="true" />
              )}
              Add
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Hides issues whose title or description contains this text.
          </p>
        </div>
      </div>

      {/* Suppression list */}
      <section className={cn(subCardClass, "overflow-hidden")} aria-labelledby={`suppressions-${repositoryId}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <h3 id={`suppressions-${repositoryId}`} className="text-sm font-medium text-gray-900 dark:text-white">
            Hidden for this repository
          </h3>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {activeSuppressionCount} on
            {repoSuppressions.length > activeSuppressionCount &&
              ` · ${repoSuppressions.length - activeSuppressionCount} off`}
          </span>
        </div>
        {repoSuppressions.length === 0 ? (
          <p className="p-4 text-sm text-gray-500 dark:text-gray-400">Nothing hidden yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {repoSuppressions.map((s) => {
              const isEnabled = s.enabled !== false;
              const sourceLabel = s.source ? SOURCE_LABELS[s.source] ?? humanize(s.source) : null;
              return (
                <li
                  key={s.id}
                  className={cn(
                    "p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3",
                    !isEnabled && "bg-gray-50 dark:bg-gray-900/40"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "text-sm font-medium break-all",
                          isEnabled ? "text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400 line-through"
                        )}
                      >
                        {suppressionLabel(s)}
                      </span>
                      {!isEnabled && <StatusBadge tone="neutral">Off</StatusBadge>}
                    </div>
                    {s.reason && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{s.reason}</p>}
                    {sourceLabel && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{sourceLabel}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSuppression(s.id, !isEnabled)}
                    disabled={savingId === s.id}
                    aria-label={`${isEnabled ? "Show again" : "Hide again"}: ${suppressionLabel(s)}`}
                    className={cn(secondaryButtonClass, "px-3 py-1.5 text-xs self-start shrink-0")}
                  >
                    {savingId === s.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : isEnabled ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {isEnabled ? "Show again" : "Hide again"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Suggestions */}
      <section className={cn(subCardClass, "overflow-hidden")} aria-labelledby={`suggestions-${repositoryId}`}>
        <div className="flex flex-wrap items-center justify-between gap-2 p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <h3 id={`suggestions-${repositoryId}`} className="text-sm font-medium text-gray-900 dark:text-white">
            Suggested rules
          </h3>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {repoSuggestions.length} for this repository
            {orgSuggestions.length > 0 && ` · ${orgSuggestions.length} from your organization`}
          </span>
        </div>

        {repoSuggestions.length === 0 && orgSuggestions.length === 0 ? (
          <p className="p-4 text-sm text-gray-500 dark:text-gray-400">
            No suggestions yet. Use &quot;Analyze recent PRs&quot; to look for patterns in comments people left on
            pull requests.
          </p>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {repoSuggestions.length > 0 && (
              <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                {repoSuggestions.map((s) => (
                  <li key={s.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[var(--warning-text)] shrink-0" aria-hidden="true" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white break-words">
                          {s.rule.name}
                        </span>
                        <StatusBadge tone="neutral">
                          {humanize(s.rule.severity)} · {humanize(s.rule.category)}
                        </StatusBadge>
                        {typeof s.frequency === "number" && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Seen {s.frequency} {s.frequency === 1 ? "time" : "times"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{s.rule.message}</p>
                      {s.rule.pattern && (
                        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 break-all">
                          Matches code: <code className="font-mono">{s.rule.pattern}</code>
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => dismissSuggestion(s.id)}
                        disabled={savingId === s.id}
                        aria-label={`Dismiss suggested rule ${s.rule.name}`}
                        className={cn(secondaryButtonClass, "px-3 py-1.5 text-xs flex-1 sm:flex-none")}
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => acceptSuggestion(s.id)}
                        disabled={savingId === s.id}
                        aria-label={`Adopt suggested rule ${s.rule.name}`}
                        className={cn(primaryButtonClass, "px-3 py-1.5 text-xs flex-1 sm:flex-none")}
                      >
                        {savingId === s.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        Adopt
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {orgSuggestions.length > 0 && (
              <div className="p-4 bg-gray-50 dark:bg-gray-900/50">
                <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Suggested for your organization (view only)
                </h4>
                <ul className="list-disc pl-5 space-y-1 text-xs text-gray-600 dark:text-gray-300">
                  {orgSuggestions.slice(0, 5).map((s) => (
                    <li key={s.id}>
                      {s.rule.name}{" "}
                      <span className="text-gray-500 dark:text-gray-400">
                        ({humanize(s.rule.severity)} · {humanize(s.rule.category)})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
