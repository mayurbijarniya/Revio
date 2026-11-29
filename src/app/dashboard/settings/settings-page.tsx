"use client";

import { useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Settings,
  User,
  CreditCard,
  BarChart3,
  Github,
  Calendar,
  Mail,
  Shield,
  Loader2,
  CheckCircle,
  Zap,
  FolderGit2,
  MessageSquare,
  FileCode,
  GitPullRequest,
  Bot,
  ExternalLink,
  Plug,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PLAN_LIMITS, type ReviewProvider } from "@/lib/constants";
import {
  PageContainer,
  PageHeader,
  StatusBadge,
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/app-shell";
import { ApiKeysPanel } from "./api-keys-panel";
import { ReviewModelCard } from "./review-model-card";

interface UserData {
  id: string;
  githubId: number;
  githubUsername: string;
  email: string | null;
  avatarUrl: string | null;
  plan: string;
  reviewProvider: ReviewProvider;
  createdAt: Date;
}

interface SettingsPageProps {
  user: UserData;
  stats: {
    repositories: number;
    conversations: number;
    reviews: number;
    messages: number;
  };
  monthlyUsage: {
    reviews: number;
    messages: number;
  };
  deepSeekAvailable: boolean;
}

const TABS = [
  { id: "account", label: "Account", icon: User },
  { id: "usage", label: "Usage", icon: BarChart3 },
  { id: "plan", label: "Plan", icon: CreditCard },
  { id: "api", label: "API & MCP", icon: Plug },
] as const;

type TabId = (typeof TABS)[number]["id"];

function isTabId(value: string | null): value is TabId {
  return TABS.some((tab) => tab.id === value);
}

const sectionTitleClass = "text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white";

function formatLimit(limit: number) {
  return limit === -1 ? "Unlimited" : limit.toLocaleString();
}

/** Monthly usage row: a bar for capped plans, plain text for unlimited ones */
function UsageRow({ label, used, limit, barClass }: { label: string; used: number; limit: number; barClass: string }) {
  const unlimited = limit === -1;
  const ratio = unlimited ? 0 : Math.min(used / limit, 1);
  const color = unlimited || ratio < 0.8 ? barClass : ratio < 1 ? "bg-[#F59E0B]" : "bg-[#EF4444]";
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{label}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {used.toLocaleString()} {unlimited ? "used (unlimited)" : `of ${limit.toLocaleString()}`}
        </span>
      </div>
      {!unlimited && (
        <div
          className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(used, limit)}
        >
          <div className={cn("h-2 rounded-full", color)} style={{ width: `${ratio * 100}%` }} />
        </div>
      )}
      {!unlimited && ratio >= 1 && (
        <p className="text-xs text-[var(--error-text)] mt-1">Monthly limit reached</p>
      )}
    </div>
  );
}

export function SettingsPage({ user, stats, monthlyUsage, deepSeekAvailable }: SettingsPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const tabParam = searchParams.get("tab");
  const activeTab: TabId = isTabId(tabParam) ? tabParam : "account";

  function selectTab(tab: TabId) {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "account") params.delete("tab");
    else params.set("tab", tab);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    const nextTab = TABS[next];
    if (!nextTab) return;
    selectTab(nextTab.id);
    document.getElementById(`settings-tab-${nextTab.id}`)?.focus();
  }

  const planLimits = PLAN_LIMITS[user.plan as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.free;

  async function handleLogout() {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  function formatDate(date: Date) {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <PageContainer width="narrow">
      <PageHeader icon={Settings} title="Settings" description="Manage your account, usage, plan and API access" />

      {/* Tabs */}
      <div role="tablist" aria-label="Settings sections" className="flex flex-wrap gap-2 mb-6 sm:mb-8">
        {TABS.map((tab, index) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`settings-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`settings-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => selectTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                "flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-sm font-medium rounded-lg border transition-colors",
                selected
                  ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700"
              )}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`settings-panel-${activeTab}`}
        aria-labelledby={`settings-tab-${activeTab}`}
      >
      {/* Account Tab */}
      {activeTab === "account" && (
        <div className="space-y-6">
          {/* Profile Card */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>
              <User className="w-5 h-5" aria-hidden="true" />
              Profile
            </h2>
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.githubUsername}
                  width={80}
                  height={80}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center mx-auto sm:mx-0">
                  <User className="w-8 h-8 text-gray-600 dark:text-gray-300" />
                </div>
              )}
              <dl className="flex-1 space-y-3 w-full">
                <div>
                  <dt className="text-sm text-gray-600 dark:text-gray-400">Username</dt>
                  <dd className="font-medium text-gray-900 dark:text-gray-100 break-words">{user.githubUsername}</dd>
                </div>
                {user.email && (
                  <div>
                    <dt className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-1">
                      <Mail className="w-3 h-3" aria-hidden="true" />
                      Email
                    </dt>
                    <dd className="font-medium text-gray-900 dark:text-gray-100 break-all">{user.email}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm text-gray-600 dark:text-gray-400 flex items-center justify-center sm:justify-start gap-1">
                    <Calendar className="w-3 h-3" aria-hidden="true" />
                    Member since
                  </dt>
                  <dd className="font-medium text-gray-900 dark:text-gray-100">{formatDate(user.createdAt)}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Connected Account */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>
              <Github className="w-5 h-5" aria-hidden="true" />
              Connected Account
            </h2>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                  <Github className="w-6 h-6 text-gray-700 dark:text-gray-300" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">GitHub</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Connected as @{user.githubUsername}
                  </div>
                </div>
              </div>
              <StatusBadge tone="success" icon={CheckCircle}>
                Connected
              </StatusBadge>
            </div>
          </div>

          {/* GitHub App Installation */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>
              <Bot className="w-5 h-5" aria-hidden="true" />
              Revio Bot
            </h2>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                The Revio Bot posts AI-powered PR reviews on your behalf. Install it on your repositories to enable automatic code reviews.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/api/auth/github?install=true"
                  className={primaryButtonClass}
                >
                  <Bot className="w-4 h-4" aria-hidden="true" />
                  Install / Update Revio Bot
                </a>
                <a
                  href="https://github.com/apps/revio-bot/installations/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButtonClass}
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  Manage on GitHub
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Use this to add the bot to new repositories or update permissions.
              </p>
            </div>
          </div>

          {/* Review Model */}
          <ReviewModelCard initialProvider={user.reviewProvider} deepSeekAvailable={deepSeekAvailable} />

          {/* Security */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>
              <Shield className="w-5 h-5" aria-hidden="true" />
              Security
            </h2>
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-gray-900 dark:text-gray-100">Sign out</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Sign out from your account on this device
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50"
                >
                  {isLoggingOut && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Usage Tab */}
      {activeTab === "usage" && (
        <div className="space-y-6">
          {/* All-time Stats */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
              All-time Statistics
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.repositories}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Repositories</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.conversations}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Conversations</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.reviews}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">PR Reviews</div>
              </div>
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.messages}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Messages</div>
              </div>
            </div>
          </div>

          {/* Monthly Usage */}
          <div className={cn(cardClass, "p-6")}>
            <h2 className={sectionTitleClass}>This month</h2>
            <div className="space-y-4">
              <UsageRow label="PR reviews" used={monthlyUsage.reviews} limit={planLimits.reviewsPerMonth} barClass="bg-[#10B981]" />
              <UsageRow label="Chat messages" used={monthlyUsage.messages} limit={planLimits.messagesPerMonth} barClass="bg-[#4F46E5]" />
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-4">
              PR reviews include reviews requested from Claude Code (MCP). Usage resets on the 1st of each month.
            </p>
          </div>
        </div>
      )}

      {/* Plan Tab */}
      {activeTab === "plan" && (
        <div className="space-y-6">
          {/* Plan summary (plan changes live on the Billing page) */}
          <div className={cn(cardClass, "p-6")}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                  <CreditCard className="w-5 h-5" aria-hidden="true" />
                  Current plan
                </h2>
                <div className="flex items-center gap-2 mt-2">
                  <StatusBadge tone={user.plan === "free" ? "neutral" : "info"} className="text-sm px-3">
                    {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                  </StatusBadge>
                </div>
              </div>
              <Link href="/dashboard/billing" className={secondaryButtonClass}>
                Manage plan
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: "Repositories", value: formatLimit(planLimits.repos), icon: FolderGit2 },
                { label: "PR reviews / month", value: formatLimit(planLimits.reviewsPerMonth), icon: GitPullRequest },
                { label: "Messages / month", value: formatLimit(planLimits.messagesPerMonth), icon: MessageSquare },
                { label: "Context chunks", value: planLimits.contextChunks.toLocaleString(), icon: FileCode },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="p-3 sm:p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-100 dark:border-gray-700">
                  <dt className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <Icon className="w-4 h-4 text-[var(--primary-text)] shrink-0" aria-hidden="true" />
                    {label}
                  </dt>
                  <dd className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Upgrade CTA */}
          {user.plan === "free" && (
            <div className="bg-[#4F46E5] rounded-lg p-6 text-white">
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="p-3 bg-white/20 rounded-lg">
                  <Zap className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">Upgrade your plan</h3>
                  <p className="text-white/80 mt-1">
                    Pro: 200 reviews and 500 chat messages a month, 10 repositories. Team: unlimited reviews, chat and repositories.
                  </p>
                  <Link
                    href="/dashboard/billing"
                    className="mt-4 inline-block text-center px-4 py-2 bg-white text-[#4F46E5] rounded-lg font-medium hover:bg-white/90 w-full sm:w-auto"
                  >
                    See plans
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* API & MCP Tab */}
      {activeTab === "api" && <ApiKeysPanel />}
      </div>
    </PageContainer>
  );
}
