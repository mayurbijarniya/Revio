"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, Plus, Loader2, Crown, Building2, FolderGit2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  EmptyState,
  ErrorState,
  InlineAlert,
  LoadingState,
  PageContainer,
  PageHeader,
  StatusBadge,
  cardClass,
  iconButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/app-shell";

interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: string;
  createdAt: Date;
  owner: {
    githubUsername: string;
    avatarUrl: string | null;
  };
  _count: {
    members: number;
    repositories: number;
  };
}

const inputClass =
  "w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F46E5]";

export default function OrganizationsPage() {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const titleId = useId();
  const nameId = useId();
  const slugId = useId();
  const slugHintId = useId();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const fetchOrganizations = useCallback(async () => {
    setInitialLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/orgs");
      const data = await response.json().catch(() => null);
      if (response.ok && data?.success !== false) {
        setOrganizations(data?.data?.organizations ?? []);
      } else {
        setLoadError(data?.error?.message || "Could not load your organizations.");
      }
    } catch (error) {
      console.error("Failed to fetch organizations:", error);
      setLoadError("Could not load your organizations. Check your connection and try again.");
    } finally {
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    setOrigin(window.location.origin);
    fetchOrganizations();
  }, [fetchOrganizations]);

  const closeModal = useCallback(() => {
    if (loading) return;
    setShowCreateModal(false);
    setOrgName("");
    setOrgSlug("");
    setCreateError(null);
  }, [loading]);

  // Focus the first field only when the dialog opens (not when loading changes)
  useEffect(() => {
    if (showCreateModal) nameInputRef.current?.focus();
  }, [showCreateModal]);

  // Escape closes the dialog
  useEffect(() => {
    if (!showCreateModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showCreateModal, closeModal]);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !orgSlug.trim()) return;

    setLoading(true);
    setCreateError(null);
    try {
      const response = await fetch("/api/orgs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: orgName, slug: orgSlug }),
      });

      if (response.ok) {
        const data = await response.json();
        setShowCreateModal(false);
        setOrgName("");
        setOrgSlug("");
        setCreateError(null);
        setOrganizations((prev) => [data.data.organization, ...prev]);
        router.push(`/dashboard/orgs/${data.data.organization.slug}`);
      } else {
        const data = await response.json().catch(() => null);
        setCreateError(data?.error?.message || "Failed to create organization");
      }
    } catch (error) {
      console.error("Create org error:", error);
      setCreateError("Failed to create organization");
    } finally {
      setLoading(false);
    }
  };

  const newOrgButton = (
    <button type="button" onClick={() => setShowCreateModal(true)} className={cn(primaryButtonClass, "w-full sm:w-auto")}>
      <Plus className="w-4 h-4" aria-hidden="true" />
      New organization
    </button>
  );

  return (
    <PageContainer>
      <PageHeader
        icon={Building2}
        title="Organizations"
        description="Manage your teams and shared repositories"
        actions={!initialLoading && !loadError ? newOrgButton : undefined}
      />

      {initialLoading ? (
        <LoadingState label="Loading organizations…" />
      ) : loadError ? (
        <div className={cardClass}>
          <ErrorState title="Could not load organizations" message={loadError} onRetry={fetchOrganizations} />
        </div>
      ) : organizations.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {organizations.map((org) => (
            <li key={org.id}>
              <Link
                href={`/dashboard/orgs/${org.slug}`}
                className={cn(
                  cardClass,
                  "block h-full p-5 sm:p-6 hover:border-[#4F46E5] dark:hover:border-indigo-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]"
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="w-12 h-12 bg-[#4F46E5] rounded-lg flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" aria-hidden="true" />
                  </div>
                  <StatusBadge tone="info">{org.plan.charAt(0).toUpperCase() + org.plan.slice(1)}</StatusBadge>
                </div>
                <h2 className="text-lg font-semibold mb-1 text-gray-900 dark:text-white break-words">{org.name}</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 break-all">@{org.slug}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" aria-hidden="true" />
                    {org._count.members} {org._count.members === 1 ? "member" : "members"}
                  </span>
                  {typeof org._count.repositories === "number" && (
                    <span className="flex items-center gap-1">
                      <FolderGit2 className="w-4 h-4" aria-hidden="true" />
                      {org._count.repositories} {org._count.repositories === 1 ? "repo" : "repos"}
                    </span>
                  )}
                  <span className="flex items-center gap-1 min-w-0">
                    <Crown className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only">Owner:</span>
                    <span className="truncate">{org.owner.githubUsername}</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={cardClass}>
          <EmptyState
            icon={Building2}
            title="No organizations yet"
            description="Create an organization to collaborate with your team, share repositories and assign PR reviews."
            action={
              <button type="button" onClick={() => setShowCreateModal(true)} className={primaryButtonClass}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Create organization
              </button>
            }
          />
        </div>
      )}

      {/* Create Organization Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={cn(cardClass, "p-6 w-full max-w-md shadow-xl")}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <h2 id={titleId} className="text-xl font-bold text-gray-900 dark:text-white">
                Create organization
              </h2>
              <button type="button" onClick={closeModal} aria-label="Close" className={cn(iconButtonClass, "-mr-2 -mt-1")}>
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleCreateOrg} className="space-y-4">
              {createError && <InlineAlert tone="error">{createError}</InlineAlert>}
              <div>
                <label htmlFor={nameId} className="block text-sm font-medium mb-1 text-gray-800 dark:text-gray-200">
                  Organization name
                </label>
                <input
                  ref={nameInputRef}
                  id={nameId}
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Acme Corporation"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor={slugId} className="block text-sm font-medium mb-1 text-gray-800 dark:text-gray-200">
                  URL slug
                </label>
                <input
                  id={slugId}
                  type="text"
                  value={orgSlug}
                  onChange={(e) => setOrgSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                  placeholder="acme-corp"
                  aria-describedby={slugHintId}
                  className={inputClass}
                  required
                />
                <p id={slugHintId} className="mt-1.5 text-xs text-gray-600 dark:text-gray-400 break-all">
                  Lowercase letters, numbers and dashes. Page address: {origin}/dashboard/orgs/
                  <span className="font-medium text-gray-800 dark:text-gray-200">{orgSlug || "your-slug"}</span>
                </p>
              </div>
              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button type="button" onClick={closeModal} className={cn(secondaryButtonClass, "flex-1")}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !orgName.trim() || !orgSlug.trim()}
                  className={cn(primaryButtonClass, "flex-1")}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  {loading ? "Creating…" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
