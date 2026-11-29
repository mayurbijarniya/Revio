"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  FolderGit2,
  Lock,
  Globe,
  Check,
  Plus,
  Loader2,
  RefreshCw,
  Star,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  EmptyState,
  InlineAlert,
  LoadingState,
  StatusBadge,
  cardClass,
  indexStatus,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/app-shell";
import type { AvailableRepository, ConnectedRepository } from "@/types/repository";

type Tab = "connected" | "available";
type VisibilityFilter = "all" | "public" | "private";

export function RepoList() {
  const [activeTab, setActiveTab] = useState<Tab>("connected");
  const [connectedRepos, setConnectedRepos] = useState<ConnectedRepository[]>([]);
  const [availableRepos, setAvailableRepos] = useState<AvailableRepository[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connecting, setConnecting] = useState<number | null>(null);
  const [indexing, setIndexing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [repoToDelete, setRepoToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [availablePage, setAvailablePage] = useState(1);
  const [hasMoreRepos, setHasMoreRepos] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const availableReposAbortController = useRef<AbortController | null>(null);
  const visibilityFilterIndex = ["all", "public", "private"].indexOf(visibilityFilter);

  const fetchConnectedRepos = useCallback(async (silent: boolean = false) => {
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch("/api/repos/connected");
      const data = await res.json();
      if (data.success) {
        setConnectedRepos(data.data.repositories);
      } else {
        if (!silent) {
          setError(data.error?.message || "Failed to fetch repositories");
        }
      }
    } catch {
      if (!silent) {
        setError("Failed to fetch repositories");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  async function fetchAvailableRepos(visibility: VisibilityFilter = visibilityFilter) {
    availableReposAbortController.current?.abort();
    const abortController = new AbortController();
    availableReposAbortController.current = abortController;

    setLoading(true);
    setError(null);
    setAvailablePage(1);
    try {
      const res = await fetch(`/api/repos?page=1&per_page=30&visibility=${visibility}`, {
        signal: abortController.signal,
      });
      const data = await res.json();
      if (data.success) {
        setAvailableRepos(data.data.repositories);
        setHasMoreRepos(data.data.hasMore);
      } else {
        setError(data.error?.message || "Failed to fetch repositories");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setError("Failed to fetch repositories");
    } finally {
      if (availableReposAbortController.current === abortController) {
        availableReposAbortController.current = null;
        setLoading(false);
      }
    }
  }

  async function loadMoreRepos() {
    availableReposAbortController.current?.abort();
    const abortController = new AbortController();
    availableReposAbortController.current = abortController;

    setLoadingMore(true);
    const nextPage = availablePage + 1;
    try {
      const res = await fetch(
        `/api/repos?page=${nextPage}&per_page=30&visibility=${visibilityFilter}`,
        { signal: abortController.signal }
      );
      const data = await res.json();
      if (data.success) {
        setAvailableRepos((prev) => [...prev, ...data.data.repositories]);
        setHasMoreRepos(data.data.hasMore);
        setAvailablePage(nextPage);
      } else {
        setError(data.error?.message || "Failed to load more repositories");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setError("Failed to load more repositories");
    } finally {
      if (availableReposAbortController.current === abortController) {
        availableReposAbortController.current = null;
        setLoadingMore(false);
      }
    }
  }

  function handleVisibilityFilterChange(visibility: VisibilityFilter) {
    setVisibilityFilter(visibility);
    void fetchAvailableRepos(visibility);
  }

  async function handleRefresh() {
    setRefreshing(true);
    setError(null);
    if (activeTab === "connected") {
      await fetchConnectedRepos();
    } else {
      await fetchAvailableRepos();
    }
    setRefreshing(false);
  }

  useEffect(() => {
    if (activeTab === "connected") {
      void fetchConnectedRepos();
    } else {
      void fetchAvailableRepos();
    }
    // Refetch only when the tab changes. fetchAvailableRepos is recreated every render,
    // so listing it would refetch on every render; it reads the current filter itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, fetchConnectedRepos]);

  useEffect(() => {
    return () => availableReposAbortController.current?.abort();
  }, []);

  useEffect(() => {
    if (activeTab !== "connected") return;
    const hasActiveIndexing = connectedRepos.some(
      (repo) => repo.indexStatus === "pending" || repo.indexStatus === "indexing"
    );
    if (!hasActiveIndexing) return;

    const interval = setInterval(() => {
      void fetchConnectedRepos(true);
    }, 3000);

    return () => clearInterval(interval);
  }, [activeTab, connectedRepos, fetchConnectedRepos]);

  async function connectRepo(repo: AvailableRepository) {
    setConnecting(repo.id);
    try {
      const res = await fetch("/api/repos/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          githubRepoId: repo.id,
          name: repo.name,
          fullName: repo.fullName,
          private: repo.private,
          defaultBranch: repo.defaultBranch,
          language: repo.language,
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Update available repos list
        setAvailableRepos((prev) =>
          prev.map((r) => (r.id === repo.id ? { ...r, isConnected: true } : r))
        );
        // Switch to connected tab
        setActiveTab("connected");
      } else {
        setError(data.error?.message || "Failed to connect repository");
      }
    } catch {
      setError("Failed to connect repository");
    } finally {
      setConnecting(null);
    }
  }

  function openDeleteDialog(repoId: string) {
    setRepoToDelete(repoId);
    setDeleteDialogOpen(true);
  }

  function closeDeleteDialog() {
    setDeleteDialogOpen(false);
    setRepoToDelete(null);
  }

  async function handleConfirmDelete() {
    if (!repoToDelete) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/repos/${repoToDelete}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setConnectedRepos((prev) => prev.filter((r) => r.id !== repoToDelete));
        closeDeleteDialog();
      } else {
        setError(data.error?.message || "Failed to disconnect repository");
        closeDeleteDialog();
      }
    } catch {
      setError("Failed to disconnect repository");
      closeDeleteDialog();
    } finally {
      setIsDeleting(false);
    }
  }

  async function indexRepo(repoId: string) {
    setIndexing(repoId);
    setError(null);

    // Update local state to show indexing
    setConnectedRepos((prev) =>
      prev.map((r) =>
        r.id === repoId ? { ...r, indexStatus: "indexing" as const, indexProgress: 0 } : r
      )
    );

    try {
      const res = await fetch(`/api/repos/${repoId}/index`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        // Refresh the repos list
        fetchConnectedRepos();
      } else {
        setError(data.error?.message || "Failed to index repository");
        // Refresh to get actual status
        fetchConnectedRepos();
      }
    } catch {
      setError("Failed to index repository");
      fetchConnectedRepos();
    } finally {
      setIndexing(null);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesQuery = (repo: { fullName: string; language: string | null; description?: string | null }) =>
    !normalizedQuery ||
    repo.fullName.toLowerCase().includes(normalizedQuery) ||
    (repo.language ?? "").toLowerCase().includes(normalizedQuery) ||
    (repo.description ?? "").toLowerCase().includes(normalizedQuery);
  const visibleConnectedRepos = connectedRepos.filter(matchesQuery);
  const visibleAvailableRepos = availableRepos.filter(matchesQuery);

  const tabClass = (active: boolean) =>
    cn(
      "px-4 py-2 text-sm font-medium rounded-lg transition-colors min-h-[36px]",
      active
        ? "bg-[#4F46E5] text-white"
        : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
    );

  const noMatches = (
    <div className={cardClass}>
      <EmptyState
        icon={Search}
        title="No matching repositories"
        description={`Nothing matches "${searchQuery.trim()}". Try a different name or language.`}
        action={
          <button type="button" onClick={() => setSearchQuery("")} className={secondaryButtonClass}>
            Clear search
          </button>
        }
      />
    </div>
  );

  return (
    <div>
      {/* Tabs and controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between mb-6 gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Repository lists">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "connected"}
            onClick={() => setActiveTab("connected")}
            className={tabClass(activeTab === "connected")}
          >
            Connected
            {!loading && activeTab === "connected" && connectedRepos.length > 0 && (
              <span className="ml-1.5 opacity-80">({connectedRepos.length})</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "available"}
            onClick={() => setActiveTab("available")}
            className={tabClass(activeTab === "available")}
          >
            Available to connect
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[12rem] sm:flex-none sm:w-64">
            <label htmlFor="repo-search" className="sr-only">
              Search repositories
            </label>
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="repo-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name or language"
              className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1.5 rounded text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {activeTab === "available" && (
            <div
              role="group"
              aria-label="Filter by visibility"
              className="relative grid grid-cols-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-1 overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="absolute left-1 top-1 bottom-1 rounded-md bg-[#4F46E5] shadow-sm transition-transform duration-200 ease-out"
                style={{
                  width: "calc((100% - 0.5rem) / 3)",
                  transform: `translateX(${visibilityFilterIndex * 100}%)`,
                }}
              />
              {([
                ["all", "All"],
                ["public", "Public"],
                ["private", "Private"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={visibilityFilter === value}
                  onClick={() => handleVisibilityFilterChange(value)}
                  className={cn(
                    "relative z-10 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-colors duration-200",
                    visibilityFilter === value
                      ? "text-white"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  )}
                >
                  {value === "private" && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  {value === "public" && <Globe className="w-3.5 h-3.5" aria-hidden="true" />}
                  {label}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className={secondaryButtonClass}
            title="Refresh repository list"
          >
            <RefreshCw className={cn("w-4 h-4", refreshing && "animate-spin")} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-4">
          <InlineAlert onDismiss={() => setError(null)}>{error}</InlineAlert>
        </div>
      )}

      {/* Loading state */}
      {loading && <LoadingState label="Loading repositories…" />}

      {/* Connected repos */}
      {!loading && activeTab === "connected" && (
        <div className="space-y-3">
          {connectedRepos.length === 0 ? (
            <div className={cardClass}>
              <EmptyState
                icon={FolderGit2}
                title="No repositories connected"
                description="Connect your first repository to start using AI-powered code reviews and chat with your codebase."
                action={
                  <button type="button" onClick={() => setActiveTab("available")} className={primaryButtonClass}>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Connect Repository
                  </button>
                }
              />
            </div>
          ) : visibleConnectedRepos.length === 0 ? (
            noMatches
          ) : (
            visibleConnectedRepos.map((repo) => (
              <ConnectedRepoCard
                key={repo.id}
                repo={repo}
                onDisconnect={() => openDeleteDialog(repo.id)}
                onIndex={() => indexRepo(repo.id)}
                isIndexing={indexing === repo.id}
              />
            ))
          )}
        </div>
      )}

      {/* Available repos */}
      {!loading && activeTab === "available" && (
        <div className="space-y-3">
          {availableRepos.length === 0 ? (
            <div className={cardClass}>
              <EmptyState
                icon={FolderGit2}
                title={
                  visibilityFilter === "all"
                    ? "No repositories found"
                    : `No ${visibilityFilter} repositories found`
                }
                description={
                  visibilityFilter === "all"
                    ? "We couldn't find any repositories in your GitHub account."
                    : `We couldn't find any ${visibilityFilter} repositories in your GitHub account.`
                }
              />
            </div>
          ) : (
            <>
              {visibleAvailableRepos.length === 0
                ? noMatches
                : visibleAvailableRepos.map((repo) => (
                    <AvailableRepoCard
                      key={repo.id}
                      repo={repo}
                      onConnect={() => connectRepo(repo)}
                      isConnecting={connecting === repo.id}
                    />
                  ))}
              {hasMoreRepos && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  {normalizedQuery && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      The filter only searches repositories loaded so far.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={loadMoreRepos}
                    disabled={loadingMore}
                    className={secondaryButtonClass}
                  >
                    {loadingMore ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <RefreshCw className="w-4 h-4" aria-hidden="true" />
                    )}
                    {loadingMore ? "Loading..." : "Load more repositories"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Disconnect Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={closeDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="Disconnect Repository"
        message="Are you sure you want to disconnect this repository? This will stop automatic PR reviews and remove all indexed data."
        confirmText="Disconnect"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

function VisibilityIcon({ isPrivate }: { isPrivate: boolean }) {
  const Icon = isPrivate ? Lock : Globe;
  const label = isPrivate ? "Private repository" : "Public repository";
  return (
    <span title={label} className="inline-flex flex-shrink-0">
      <Icon className="w-3.5 h-3.5 text-gray-400" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

function ConnectedRepoCard({
  repo,
  onDisconnect,
  onIndex,
  isIndexing,
}: {
  repo: ConnectedRepository;
  onDisconnect: () => void;
  onIndex: () => void;
  isIndexing: boolean;
}) {
  const canIndex = repo.indexStatus === "pending" || repo.indexStatus === "failed" || repo.indexStatus === "stale";
  const showIndexButton = canIndex || repo.indexStatus === "indexed";
  const busy = isIndexing || repo.indexStatus === "indexing";
  const status = indexStatus(repo.indexStatus);

  return (
    <div className={cn(cardClass, "p-4")}>
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="flex items-start gap-3 w-full sm:w-auto min-w-0">
          <FolderGit2 className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/dashboard/repos/${repo.id}`}
                className="font-medium text-gray-900 dark:text-white hover:text-[var(--primary-text)] break-all"
              >
                {repo.fullName}
              </Link>
              <VisibilityIcon isPrivate={repo.private} />
            </div>
            <div className="flex items-center gap-x-3 gap-y-1 mt-1 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
              {repo.language && <span>{repo.language}</span>}
              <StatusBadge tone={status.tone}>
                {repo.indexStatus === "indexing" ? `Indexing ${repo.indexProgress}%` : status.label}
              </StatusBadge>
              {repo.indexedAt && repo.indexStatus === "indexed" && (
                <span className="whitespace-nowrap">
                  {repo.fileCount} files, {repo.chunkCount} chunks
                </span>
              )}
            </div>
            {repo.indexError && (
              <p className="mt-1.5 text-xs text-[var(--error-text)] break-words">{repo.indexError}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
          {showIndexButton && (
            <button
              type="button"
              onClick={onIndex}
              disabled={busy}
              className={cn(
                canIndex || busy ? primaryButtonClass : secondaryButtonClass,
                "px-3 py-1.5 flex-1 sm:flex-none"
              )}
              title={canIndex ? "Start indexing" : "Reindex"}
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
              {canIndex ? "Index" : "Reindex"}
            </button>
          )}
          <button
            type="button"
            onClick={onDisconnect}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border border-red-200 dark:border-red-900/60 bg-[var(--error-subtle)] text-[var(--error-text)] hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50 disabled:cursor-not-allowed flex-1 sm:flex-none min-h-[36px]"
          >
            Disconnect
          </button>
        </div>
      </div>
    </div>
  );
}

function AvailableRepoCard({
  repo,
  onConnect,
  isConnecting,
}: {
  repo: AvailableRepository;
  onConnect: () => void;
  isConnecting: boolean;
}) {
  return (
    <div className={cn(cardClass, "p-4")}>
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div className="flex items-start gap-3 w-full sm:w-auto min-w-0">
          <FolderGit2 className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-gray-900 dark:text-white break-all">{repo.fullName}</span>
              <VisibilityIcon isPrivate={repo.private} />
            </div>
            {repo.description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{repo.description}</p>
            )}
            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
              {repo.language && <span>{repo.language}</span>}
              {repo.stargazersCount > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="sr-only">Stars:</span>
                  {repo.stargazersCount}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="w-full sm:w-auto flex justify-end shrink-0">
          {repo.isConnected ? (
            <StatusBadge tone="success" icon={Check} className="px-3 py-1.5 text-sm">
              Connected
            </StatusBadge>
          ) : (
            <button
              type="button"
              onClick={onConnect}
              disabled={isConnecting}
              className={cn(primaryButtonClass, "px-3 py-1.5 w-full sm:w-auto")}
            >
              {isConnecting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4" aria-hidden="true" />
              )}
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
