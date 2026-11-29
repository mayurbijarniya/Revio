"use client";

import { useState, useEffect, useCallback, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Settings,
  Trash2,
  Crown,
  Shield,
  User,
  Plus,
  Loader2,
  FolderGit2,
  Activity,
  RefreshCw,
  Clock,
  GitPullRequest,
  UserPlus,
  UserMinus,
  FileCode,
  ArrowLeft,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  EmptyState,
  InlineAlert,
  LoadingState,
  PageContainer,
  PageHeader,
  StatusBadge,
  cardClass,
  iconButtonClass,
  indexStatus,
  primaryButtonClass,
  secondaryButtonClass,
  type StatusTone,
} from "@/components/ui/app-shell";

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

const ROLE_DESCRIPTIONS: Record<string, string> = {
  admin: "Admins can add and remove members and repositories.",
  member: "Members can use the organization's repositories.",
  viewer: "Viewers have read-only access.",
};

/** Label and tone for each activity type, so meaning is not carried by icon color alone */
const ACTIVITY_TYPES: Record<string, { label: string; tone: StatusTone }> = {
  repo_added: { label: "Repo added", tone: "success" },
  repo_removed: { label: "Repo removed", tone: "error" },
  pr_reviewed: { label: "PR review", tone: "info" },
  member_joined: { label: "Member joined", tone: "success" },
  member_left: { label: "Member left", tone: "warning" },
  repo_indexed: { label: "Indexed", tone: "neutral" },
};

const fieldClass =
  "w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-[#4F46E5] disabled:opacity-50";

function SectionStatus({ status }: { status: { type: "success" | "error"; message: string } | null }) {
  if (!status) return null;
  return <InlineAlert tone={status.type}>{status.message}</InlineAlert>;
}

interface OrgMember {
  id: string;
  role: string;
  user: {
    id: string;
    githubUsername: string;
    avatarUrl: string | null;
  };
}

interface OrgRepository {
  id: string;
  name: string;
  fullName: string;
  private: boolean;
  language: string | null;
  indexStatus: string;
  prReviewCount: number;
  conversationCount: number;
}

interface OrgActivity {
  id: string;
  type: string;
  title: string;
  description: string | null;
  createdAt: string;
  user: {
    id: string;
    githubUsername: string;
    avatarUrl: string | null;
  };
  repository: {
    id: string;
    name: string;
    fullName: string;
  } | null;
}

interface TeamAnalytics {
  team: {
    totalReviews: number;
    completedReviews: number;
    pendingReviews: number;
    totalIssuesFound: number;
    criticalIssuesFound: number;
    satisfactionRate: number;
    avgProcessingTimeMs: number;
  };
  developers: Array<{
    userId: string;
    username: string;
    avatarUrl: string | null;
    prsAuthored: number;
    reviewsRequested: number;
    avgIssuesPerPr: number;
  }>;
}

interface OrganizationPageProps {
  organization: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    createdAt: Date;
    userRole: string;
    isOwner: boolean;
    members: OrgMember[];
    _count: {
      repositories: number;
    };
  };
}

export default function OrganizationPage({ organization: initialOrg }: OrganizationPageProps) {
  const router = useRouter();
  const [organization, setOrganization] = useState(initialOrg);
  const [inviteUsername, setInviteUsername] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [showSettings, setShowSettings] = useState(false);
  const [editName, setEditName] = useState(initialOrg.name);
  const [loading, setLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [deletingOrg, setDeletingOrg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [repoStatus, setRepoStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [memberStatus, setMemberStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [settingsStatus, setSettingsStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [memberToRemove, setMemberToRemove] = useState<{ id: string; username: string } | null>(null);
  const [repoToRemove, setRepoToRemove] = useState<{ id: string; fullName: string } | null>(null);
  const [deleteOrgDialogOpen, setDeleteOrgDialogOpen] = useState(false);
  const [roleChange, setRoleChange] = useState<{ memberId: string; username: string; from: string; to: string } | null>(null);
  const settingsTitleId = useId();
  const settingsNameId = useId();
  const settingsSlugId = useId();
  const inviteUsernameId = useId();
  const inviteRoleId = useId();
  const repoSelectId = useId();
  const [repositories, setRepositories] = useState<OrgRepository[]>([]);
  const [availableRepos, setAvailableRepos] = useState<OrgRepository[]>([]);
  const [selectedRepoId, setSelectedRepoId] = useState("");
  const [activities, setActivities] = useState<OrgActivity[]>([]);
  const [analytics, setAnalytics] = useState<TeamAnalytics | null>(null);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [loadingAvailableRepos, setLoadingAvailableRepos] = useState(true);
  const [addingRepo, setAddingRepo] = useState(false);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  const canManageRepos = organization.userRole === "owner" || organization.userRole === "admin";

  // Fetch organization repositories
  const fetchRepositories = useCallback(async () => {
    setLoadingRepos(true);
    try {
      const res = await fetch(`/api/orgs/${organization.id}/repos`);
      const data = await res.json();
      if (data.success) {
        setRepositories(data.data.repositories);
      }
    } catch {
      // Failed to fetch repositories
    } finally {
      setLoadingRepos(false);
    }
  }, [organization.id]);

  // Fetch organization activities
  const fetchActivities = useCallback(async () => {
    setLoadingActivities(true);
    try {
      const res = await fetch(`/api/orgs/${organization.id}/activity?limit=20`);
      const data = await res.json();
      if (data.success) {
        setActivities(data.data.activities);
      }
    } catch {
      // Failed to fetch activities
    } finally {
      setLoadingActivities(false);
    }
  }, [organization.id]);

  // Fetch team analytics
  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch(`/api/orgs/${organization.id}/analytics?days=30`);
      const data = await res.json();
      if (data.success) {
        setAnalytics(data.data);
      }
    } catch {
      // Failed to fetch analytics
    } finally {
      setLoadingAnalytics(false);
    }
  }, [organization.id]);

  const fetchAvailableRepos = useCallback(async () => {
    setLoadingAvailableRepos(true);
    try {
      const res = await fetch("/api/repos/connected");
      const data = await res.json();
      if (data.success) {
        setAvailableRepos(
          data.data.repositories.filter((repo: OrgRepository & { organizationId: string | null }) => !repo.organizationId)
        );
      }
    } catch {
      // Failed to fetch connected repositories
    } finally {
      setLoadingAvailableRepos(false);
    }
  }, []);

  // Fetch data on mount
  useEffect(() => {
    fetchRepositories();
    fetchActivities();
    fetchAnalytics();
    fetchAvailableRepos();
  }, [fetchRepositories, fetchActivities, fetchAnalytics, fetchAvailableRepos]);

  const showError = (message: string) => {
    setErrorMsg(message);
  };

  const showSectionStatus = (
    setter: React.Dispatch<React.SetStateAction<{ type: "success" | "error"; message: string } | null>>,
    type: "success" | "error",
    message: string
  ) => {
    setter({ type, message });
    if (type === "success") {
      setTimeout(() => setter(null), 3000);
    }
  };

  const refreshOrganizationData = useCallback(async () => {
    await Promise.all([fetchRepositories(), fetchAvailableRepos(), fetchActivities(), fetchAnalytics()]);
  }, [fetchRepositories, fetchAvailableRepos, fetchActivities, fetchAnalytics]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteUsername.trim()) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          githubUsername: inviteUsername,
          role: inviteRole,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setInviteUsername("");
        // Update local state with new member
        setOrganization((prev) => ({
          ...prev,
          members: [...prev.members, data.data.member],
        }));
        await fetchActivities();
        showSectionStatus(setMemberStatus, "success", `${inviteUsername} has been added to the organization`);
      } else {
        const data = await response.json();
        showSectionStatus(setMemberStatus, "error", data.error?.message || "Failed to add member");
      }
    } catch (error) {
      console.error("Invite error:", error);
      showSectionStatus(setMemberStatus, "error", "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!memberToRemove) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}/members`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId: memberToRemove.id }),
      });

      if (response.ok) {
        // Update local state
        setOrganization((prev) => ({
          ...prev,
          members: prev.members.filter((m) => m.id !== memberToRemove.id),
        }));
        setMemberToRemove(null);
        await fetchActivities();
        showSectionStatus(setMemberStatus, "success", "Member removed successfully");
      } else {
        const data = await response.json();
        showSectionStatus(setMemberStatus, "error", data.error?.message || "Failed to remove member");
      }
    } catch (error) {
      console.error("Remove member error:", error);
      showSectionStatus(setMemberStatus, "error", "Failed to remove member");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (memberId: string, newRole: string, username: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberId, role: newRole }),
      });

      if (response.ok) {
        // Update local state
        setOrganization((prev) => ({
          ...prev,
          members: prev.members.map((m) =>
            m.id === memberId ? { ...m, role: newRole } : m
          ),
        }));
        await fetchActivities();
        showSectionStatus(setMemberStatus, "success", `${username} is now ${ROLE_LABELS[newRole] ?? newRole}`);
      } else {
        const data = await response.json();
        showSectionStatus(setMemberStatus, "error", data.error?.message || "Failed to update role");
      }
    } catch (error) {
      console.error("Update role error:", error);
      showSectionStatus(setMemberStatus, "error", "Failed to update role");
    } finally {
      setLoading(false);
      setRoleChange(null);
    }
  };

  const handleAddRepository = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRepoId || addingRepo) return;

    setAddingRepo(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}/repos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repositoryId: selectedRepoId }),
      });

      const data = await response.json();
      if (data.success) {
        setSelectedRepoId("");
        setOrganization((prev) => ({
          ...prev,
          _count: {
            ...prev._count,
            repositories: prev._count.repositories + 1,
          },
        }));
        await refreshOrganizationData();
        showSectionStatus(setRepoStatus, "success", "Repository added to organization");
      } else {
        showSectionStatus(setRepoStatus, "error", data.error?.message || "Failed to add repository");
      }
    } catch (error) {
      console.error("Add repository error:", error);
      showSectionStatus(setRepoStatus, "error", "Failed to add repository");
    } finally {
      setAddingRepo(false);
    }
  };

  const handleRemoveRepository = async () => {
    if (!repoToRemove) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}/repos`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repositoryId: repoToRemove.id }),
      });

      const data = await response.json();
      if (data.success) {
        setRepositories((prev) => prev.filter((repo) => repo.id !== repoToRemove.id));
        setOrganization((prev) => ({
          ...prev,
          _count: {
            ...prev._count,
            repositories: Math.max(0, prev._count.repositories - 1),
          },
        }));
        await refreshOrganizationData();
        setRepoToRemove(null);
        showSectionStatus(setRepoStatus, "success", "Repository removed from organization");
      } else {
        showSectionStatus(setRepoStatus, "error", data.error?.message || "Failed to remove repository");
      }
    } catch (error) {
      console.error("Remove repository error:", error);
      showSectionStatus(setRepoStatus, "error", "Failed to remove repository");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrganization = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;

    setSavingSettings(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim() }),
      });

      const data = await response.json();
      if (data.success) {
        setOrganization((prev) => ({
          ...prev,
          name: data.data.organization.name,
        }));
        setShowSettings(false);
        await fetchActivities();
        showSectionStatus(setSettingsStatus, "success", "Organization settings updated");
      } else {
        showSectionStatus(setSettingsStatus, "error", data.error?.message || "Failed to update organization");
      }
    } catch (error) {
      console.error("Update organization error:", error);
      showSectionStatus(setSettingsStatus, "error", "Failed to update organization");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeleteOrganization = async () => {
    setDeletingOrg(true);
    try {
      const response = await fetch(`/api/orgs/${organization.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (data.success) {
        router.push("/dashboard/orgs");
        router.refresh();
      } else {
        showError(data.error?.message || "Failed to delete organization");
        setDeleteOrgDialogOpen(false);
      }
    } catch (error) {
      console.error("Delete organization error:", error);
      showError("Failed to delete organization");
      setDeleteOrgDialogOpen(false);
    } finally {
      setDeletingOrg(false);
    }
  };

  const canManageMembers = organization.userRole === "owner" || organization.userRole === "admin";

  // Escape closes the settings dialog
  useEffect(() => {
    if (!showSettings) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !savingSettings) setShowSettings(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showSettings, savingSettings]);

  const roleIcons = {
    owner: Crown,
    admin: Shield,
    member: User,
    viewer: User,
  };

  return (
    <PageContainer>
      {/* Back button */}
      <Link
        href="/dashboard/orgs"
        className="inline-flex items-center gap-2 min-h-[36px] text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 mb-4"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to organizations
      </Link>

      <PageHeader
        icon={Users}
        title={organization.name}
        description={`@${organization.slug}`}
        actions={
          organization.isOwner ? (
            <button
              type="button"
              onClick={() => {
                setEditName(organization.name);
                setSettingsStatus(null);
                setShowSettings(true);
              }}
              className={secondaryButtonClass}
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              Settings
            </button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <FolderGit2 className="w-4 h-4" aria-hidden="true" />
            {organization._count.repositories} {organization._count.repositories === 1 ? "repository" : "repositories"}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" aria-hidden="true" />
            {organization.members.length} {organization.members.length === 1 ? "member" : "members"}
          </span>
          <StatusBadge tone="info">
            {organization.plan.charAt(0).toUpperCase() + organization.plan.slice(1)} plan
          </StatusBadge>
          <StatusBadge tone="neutral">Your role: {ROLE_LABELS[organization.userRole] ?? organization.userRole}</StatusBadge>
        </div>
      </PageHeader>

      {(errorMsg || (settingsStatus?.type === "success" && !showSettings)) && (
        <div className="mb-6 space-y-3">
          {errorMsg && (
            <InlineAlert tone="error" onDismiss={() => setErrorMsg(null)}>
              {errorMsg}
            </InlineAlert>
          )}
          {settingsStatus?.type === "success" && !showSettings && (
            <InlineAlert tone="success">{settingsStatus.message}</InlineAlert>
          )}
        </div>
      )}

      <div className="space-y-6">
        {/* Team Analytics Section */}
        <section className={cn(cardClass, "overflow-hidden")}>
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold flex flex-wrap items-center gap-x-2 text-gray-900 dark:text-white">
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
              Team analytics
              <span className="text-sm font-normal text-gray-600 dark:text-gray-400">(last 30 days)</span>
            </h2>
            <button
              type="button"
              onClick={fetchAnalytics}
              disabled={loadingAnalytics}
              aria-label="Refresh team analytics"
              className={iconButtonClass}
            >
              {loadingAnalytics ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {loadingAnalytics ? (
            <LoadingState label="Loading analytics…" className="py-12" />
          ) : analytics ? (
            <div className="p-4 sm:p-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm mb-1">
                    <GitPullRequest className="w-4 h-4" aria-hidden="true" />
                    Total Reviews
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.team.totalReviews}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    {analytics.team.completedReviews} completed, {analytics.team.pendingReviews} pending
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm mb-1">
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    Issues Found
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.team.totalIssuesFound}</div>
                  <div className="text-xs text-[var(--error-text)] mt-1">
                    {analytics.team.criticalIssuesFound} critical/high severity
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm mb-1">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Satisfaction
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">{analytics.team.satisfactionRate}%</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Based on review feedback
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm mb-1">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    Avg Review Time
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white">
                    {Math.round(analytics.team.avgProcessingTimeMs / 1000)}s
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Per review processing
                  </div>
                </div>
              </div>

              {/* Top Contributors */}
              {analytics.developers.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" aria-hidden="true" />
                    Top Contributors
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {analytics.developers.slice(0, 6).map((dev) => (
                      <div
                        key={dev.userId}
                        className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                      >
                        {dev.avatarUrl ? (
                          <Image
                            src={dev.avatarUrl}
                            alt={dev.username}
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate text-gray-900 dark:text-gray-200">{dev.username}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {dev.prsAuthored} PRs · {dev.avgIssuesPerPr} avg issues
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState
              icon={BarChart3}
              title="No analytics yet"
              description="Analytics appear once PR reviews run on this organization's repositories."
            />
          )}
        </section>

        {/* Repositories Section */}
        <section className={cn(cardClass, "overflow-hidden")}>
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
              <FolderGit2 className="w-5 h-5" aria-hidden="true" />
              Repositories
              <span className="text-sm font-normal text-gray-600 dark:text-gray-400">
                ({repositories.length})
              </span>
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {canManageRepos && (
                <form onSubmit={handleAddRepository} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <label htmlFor={repoSelectId} className="sr-only">
                    Repository to add
                  </label>
                  <div className="relative w-full sm:min-w-[240px]">
                    <select
                      id={repoSelectId}
                      value={selectedRepoId}
                      onChange={(e) => setSelectedRepoId(e.target.value)}
                      disabled={loadingAvailableRepos || addingRepo || availableRepos.length === 0}
                      className={cn(fieldClass, "appearance-none pr-8")}
                    >
                      <option value="">
                        {loadingAvailableRepos
                          ? "Loading repositories..."
                          : availableRepos.length === 0
                            ? "No personal repos available"
                            : "Select repository"}
                      </option>
                      {availableRepos.map((repo) => (
                        <option key={repo.id} value={repo.id}>
                          {repo.fullName}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={addingRepo || !selectedRepoId}
                    className={cn(primaryButtonClass, "whitespace-nowrap")}
                  >
                    {addingRepo ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    )}
                    Add repository
                  </button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  fetchRepositories();
                  fetchAvailableRepos();
                }}
                disabled={loadingRepos || loadingAvailableRepos}
                aria-label="Refresh repositories"
                className={cn(iconButtonClass, "self-end sm:self-auto")}
              >
                {loadingRepos || loadingAvailableRepos ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          {repoStatus && (
            <div className="mx-4 sm:mx-6 mt-4">
              <SectionStatus status={repoStatus} />
            </div>
          )}
          {loadingRepos ? (
            <LoadingState label="Loading repositories…" className="py-12" />
          ) : repositories.length === 0 ? (
            <EmptyState
              icon={FolderGit2}
              title="No repositories in this organization"
              description={
                canManageRepos
                  ? availableRepos.length > 0
                    ? "Use the selector above to add a connected repository."
                    : "Connect a repository first, then add it to this organization."
                  : "Ask an organization admin to add repositories."
              }
              action={
                canManageRepos && availableRepos.length === 0 && !loadingAvailableRepos ? (
                  <Link href="/dashboard/repos" className={primaryButtonClass}>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Connect a repository
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {repositories.map((repo) => {
                const status = indexStatus(repo.indexStatus);
                return (
                  <div
                    key={repo.id}
                    className="flex items-center justify-between gap-2 px-4 sm:px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <Link href={`/dashboard/repos/${repo.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                      <FolderGit2 className="w-5 h-5 text-gray-500 dark:text-gray-400 flex-shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 dark:text-gray-200 truncate">{repo.fullName}</div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                          {repo.language && <span>{repo.language}</span>}
                          <span className="flex items-center gap-1">
                            <GitPullRequest className="w-3.5 h-3.5" aria-hidden="true" />
                            {repo.prReviewCount} reviews
                          </span>
                          <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                        </div>
                      </div>
                    </Link>
                    {canManageRepos && (
                      <button
                        type="button"
                        onClick={() => setRepoToRemove({ id: repo.id, fullName: repo.fullName })}
                        disabled={loading}
                        aria-label={`Remove ${repo.fullName} from organization`}
                        title="Remove from organization"
                        className="p-2 text-[var(--error-text)] hover:bg-[var(--error-subtle)] rounded-lg transition-colors disabled:opacity-50 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Invite Section */}
        {canManageMembers && (
          <section className={cn(cardClass, "p-4 sm:p-6")}>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add team member</h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Add someone who has already signed in to Revio using their GitHub username.
              </p>
            </div>
            <form onSubmit={handleInvite} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end lg:flex-nowrap">
              <div className="flex-1 min-w-0">
                <label htmlFor={inviteUsernameId} className="block text-sm font-medium mb-1 text-gray-800 dark:text-gray-200">
                  GitHub username
                </label>
                <input
                  id={inviteUsernameId}
                  type="text"
                  placeholder="octocat"
                  autoComplete="off"
                  value={inviteUsername}
                  onChange={(e) => setInviteUsername(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="sm:w-44">
                <label htmlFor={inviteRoleId} className="block text-sm font-medium mb-1 text-gray-800 dark:text-gray-200">
                  Role
                </label>
                <div className="relative">
                <select
                  id={inviteRoleId}
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as typeof inviteRole)}
                  className={cn(fieldClass, "appearance-none pr-9")}
                >
                  <option value="viewer">Viewer</option>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </div>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading || !inviteUsername.trim()}
                className={cn(primaryButtonClass, "whitespace-nowrap")}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="w-4 h-4" aria-hidden="true" />
                )}
                Add member
              </button>
            </form>
            {memberStatus && (
              <div className="mt-4">
                <SectionStatus status={memberStatus} />
              </div>
            )}
          </section>
        )}

        {/* Members List */}
        <section className={cn(cardClass, "overflow-hidden")}>
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Team members ({organization.members.length})
            </h2>
            {!canManageMembers && memberStatus && (
              <div className="mt-3">
                <SectionStatus status={memberStatus} />
              </div>
            )}
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {organization.members.map((member) => {
              const RoleIcon = roleIcons[member.role as keyof typeof roleIcons] || User;

              return (
                <div key={member.id} className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    {member.user.avatarUrl ? (
                      <Image
                        src={member.user.avatarUrl}
                        alt={member.user.githubUsername}
                        width={40}
                        height={40}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center border border-gray-200 dark:border-gray-600">
                        <User className="w-5 h-5 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-gray-200 break-all">{member.user.githubUsername}</span>
                        {member.role === "owner" && (
                          <StatusBadge tone="warning" icon={Crown}>
                            Owner
                          </StatusBadge>
                        )}
                      </div>
                      {member.role !== "owner" && (
                        <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <RoleIcon className="w-3 h-3" aria-hidden="true" />
                          <span>{ROLE_LABELS[member.role] ?? member.role}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {canManageMembers && member.role !== "owner" && (
                    <div className="flex items-center gap-2">
                      <div className="relative w-32">
                        <select
                          value={member.role}
                          onChange={(e) =>
                            setRoleChange({
                              memberId: member.id,
                              username: member.user.githubUsername,
                              from: member.role,
                              to: e.target.value,
                            })
                          }
                          disabled={loading}
                          aria-label={`Role for ${member.user.githubUsername}`}
                          className={cn(fieldClass, "appearance-none pr-8")}
                        >
                          <option value="viewer">Viewer</option>
                          <option value="member">Member</option>
                          <option value="admin">Admin</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                          <ChevronDown className="h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMemberToRemove({ id: member.id, username: member.user.githubUsername })}
                        disabled={loading}
                        aria-label={`Remove ${member.user.githubUsername} from organization`}
                        title="Remove member"
                        className="p-2 text-[var(--error-text)] hover:bg-[var(--error-subtle)] rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Activity Feed */}
        <section className={cn(cardClass, "overflow-hidden")}>
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
              <Activity className="w-5 h-5" aria-hidden="true" />
              Recent activity
            </h2>
            <button
              type="button"
              onClick={fetchActivities}
              disabled={loadingActivities}
              aria-label="Refresh activity"
              className={iconButtonClass}
            >
              {loadingActivities ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {loadingActivities ? (
            <LoadingState label="Loading activity…" className="py-12" />
          ) : activities.length === 0 ? (
            <EmptyState icon={Activity} title="No recent activity" description="Repository, member and review events show up here." />
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {activities.map((activity) => {
                const ActivityIcon = activity.type === "repo_added" ? FolderGit2
                  : activity.type === "repo_removed" ? FolderGit2
                    : activity.type === "pr_reviewed" ? GitPullRequest
                      : activity.type === "member_joined" ? UserPlus
                        : activity.type === "member_left" ? UserMinus
                          : activity.type === "repo_indexed" ? FileCode
                            : Clock;

                const typeInfo = ACTIVITY_TYPES[activity.type] ?? { label: "Activity", tone: "neutral" as StatusTone };
                const iconColor = {
                  success: "text-[var(--success-text)]",
                  error: "text-[var(--error-text)]",
                  info: "text-[var(--primary-text)]",
                  warning: "text-[var(--warning-text)]",
                  neutral: "text-gray-600 dark:text-gray-400",
                }[typeInfo.tone];

                return (
                  <div key={activity.id} className="px-4 sm:px-6 py-4 flex items-start gap-3 sm:gap-4">
                    <div className={cn("p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50 shrink-0", iconColor)}>
                      <ActivityIcon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <StatusBadge tone={typeInfo.tone}>{typeInfo.label}</StatusBadge>
                        {activity.repository && (
                          <Link
                            href={`/dashboard/repos/${activity.repository.id}`}
                            className="text-xs font-medium text-[var(--primary-text)] hover:underline break-all"
                          >
                            {activity.repository.name}
                          </Link>
                        )}
                      </div>
                      <p className="text-sm mt-1 text-gray-900 dark:text-gray-100">
                        <span className="font-medium">{activity.user.githubUsername}</span>{" "}
                        <span className="text-gray-700 dark:text-gray-300">{activity.title}</span>
                      </p>
                      {activity.description && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{activity.description}</p>
                      )}
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        <time dateTime={activity.createdAt}>{new Date(activity.createdAt).toLocaleString()}</time>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Danger Zone */}
        {organization.isOwner && (
          <section className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-900/60 overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-red-200 dark:border-red-900/60 bg-[var(--error-subtle)]">
              <h2 className="text-lg font-semibold text-[var(--error-text)]">Danger zone</h2>
            </div>
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-gray-900 dark:text-gray-200">Delete organization</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Permanently delete this organization. Only possible when it has no repositories and no other members. This cannot be undone.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteOrgDialogOpen(true)}
                  disabled={deletingOrg}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium disabled:opacity-50 shrink-0"
                >
                  {deletingOrg && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Delete organization
                </button>
              </div>
            </div>
          </section>
        )}
      </div>

      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingSettings) setShowSettings(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={settingsTitleId}
            className={cn(cardClass, "w-full max-w-md p-6 shadow-xl")}
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id={settingsTitleId} className="text-lg font-semibold text-gray-900 dark:text-white">
                  Organization settings
                </h2>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">Update the organization display name.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className={cn(iconButtonClass, "-mr-2 -mt-1")}
                aria-label="Close settings"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleUpdateOrganization} className="space-y-4">
              {settingsStatus?.type === "error" && <SectionStatus status={settingsStatus} />}
              <div>
                <label htmlFor={settingsNameId} className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-200">
                  Organization name
                </label>
                <input
                  id={settingsNameId}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={fieldClass}
                  autoFocus
                  required
                />
              </div>

              <div>
                <label htmlFor={settingsSlugId} className="mb-1 block text-sm font-medium text-gray-800 dark:text-gray-200">
                  URL slug
                </label>
                <input
                  id={settingsSlugId}
                  value={organization.slug}
                  disabled
                  aria-describedby={`${settingsSlugId}-hint`}
                  className={cn(fieldClass, "bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400")}
                />
                <p id={`${settingsSlugId}-hint`} className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  Slugs are fixed after the organization is created.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button type="button" onClick={() => setShowSettings(false)} className={cn(secondaryButtonClass, "flex-1")}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSettings || !editName.trim()}
                  className={cn(primaryButtonClass, "flex-1")}
                >
                  {savingSettings && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={roleChange !== null}
        onClose={() => setRoleChange(null)}
        onConfirm={() => {
          if (roleChange) handleUpdateRole(roleChange.memberId, roleChange.to, roleChange.username);
        }}
        title={roleChange ? `Make ${roleChange.username} ${ROLE_LABELS[roleChange.to] ?? roleChange.to}?` : "Change role"}
        message={
          roleChange
            ? `${roleChange.username} goes from ${ROLE_LABELS[roleChange.from] ?? roleChange.from} to ${
                ROLE_LABELS[roleChange.to] ?? roleChange.to
              }. ${ROLE_DESCRIPTIONS[roleChange.to] ?? ""}`
            : ""
        }
        confirmText="Change role"
        variant={roleChange?.to === "admin" ? "warning" : "default"}
        isLoading={loading && roleChange !== null}
      />

      <ConfirmDialog
        isOpen={memberToRemove !== null}
        onClose={() => setMemberToRemove(null)}
        onConfirm={handleRemoveMember}
        title="Remove team member?"
        message={
          memberToRemove
            ? `Remove ${memberToRemove.username} from ${organization.name}? They will lose access to this organization's repositories and analytics.`
            : ""
        }
        confirmText="Remove"
        variant="danger"
        isLoading={loading}
      />

      <ConfirmDialog
        isOpen={repoToRemove !== null}
        onClose={() => setRepoToRemove(null)}
        onConfirm={handleRemoveRepository}
        title="Remove repository?"
        message={
          repoToRemove
            ? `Remove ${repoToRemove.fullName} from ${organization.name}? The repository will move back to your personal connected repositories.`
            : ""
        }
        confirmText="Remove"
        variant="danger"
        isLoading={loading}
      />

      <ConfirmDialog
        isOpen={deleteOrgDialogOpen}
        onClose={() => setDeleteOrgDialogOpen(false)}
        onConfirm={handleDeleteOrganization}
        title="Delete organization?"
        message={`Delete ${organization.name}? This is only allowed when the organization has no repositories and no other members.`}
        confirmText="Delete"
        variant="danger"
        isLoading={deletingOrg}
      />
    </PageContainer>
  );
}
