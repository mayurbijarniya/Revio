"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Zap, Users, CreditCard, Loader2, Crown, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PLAN_LIMITS } from "@/lib/constants";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  ErrorState,
  InlineAlert,
  LoadingState,
  PageContainer,
  PageHeader,
  StatusBadge,
  cardClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/ui/app-shell";

type PlanId = keyof typeof PLAN_LIMITS;

interface UsageData {
  plan: string;
  usage: {
    repositories: number;
    prReviews: number;
    messages: number;
  };
}

interface PlanDefinition {
  id: PlanId;
  name: string;
  /** Monthly price in dollars */
  monthlyPrice: number;
  /** Yearly price in dollars (paid plans only) */
  yearlyPrice?: number;
  description: string;
  icon: typeof Zap;
  features: string[];
  notIncluded: string[];
  popular: boolean;
}

const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    description: "For individual developers getting started",
    icon: Zap,
    features: [
      "2 connected repositories",
      "20 PR reviews / month",
      "50 chat messages / month",
      "10 context chunks per query",
      "Community support",
    ],
    notIncluded: ["Custom review rules", "Priority support", "Team features"],
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 19,
    yearlyPrice: 190,
    description: "For professional developers and freelancers",
    icon: Crown,
    features: [
      "10 connected repositories",
      "200 PR reviews / month",
      "500 chat messages / month",
      "15 context chunks per query",
      "Custom review rules",
      "Priority support",
    ],
    notIncluded: ["Team features", "API access"],
    popular: true,
  },
  {
    id: "team",
    name: "Team",
    monthlyPrice: 49,
    yearlyPrice: 490,
    description: "For small teams and startups",
    icon: Users,
    features: [
      "Unlimited repositories",
      "Unlimited PR reviews",
      "Unlimited chat messages",
      "25 context chunks per query",
      "Custom review rules",
      "Priority support",
      "Team management",
      "API access",
    ],
    notIncluded: [],
    popular: false,
  },
];

const PLAN_ORDER: PlanId[] = ["free", "pro", "team"];

function isPlanId(value: string | null | undefined): value is PlanId {
  return value === "free" || value === "pro" || value === "team";
}

function yearlySavingPercent(plan: PlanDefinition): number {
  if (!plan.yearlyPrice || plan.monthlyPrice === 0) return 0;
  return Math.round(((plan.monthlyPrice * 12 - plan.yearlyPrice) / (plan.monthlyPrice * 12)) * 100);
}

/** The smallest saving across paid plans, so the toggle label never overstates it */
const YEARLY_SAVING = Math.min(...PLANS.filter((p) => p.yearlyPrice).map(yearlySavingPercent));

function formatLimit(limit: number, unit: string): string {
  return limit === -1 ? `Unlimited ${unit}` : `${limit.toLocaleString()} ${unit}`;
}

function planLimitSummary(planId: PlanId): string {
  const limits = PLAN_LIMITS[planId];
  return [
    formatLimit(limits.repos, "repositories"),
    formatLimit(limits.reviewsPerMonth, "PR reviews a month"),
    formatLimit(limits.messagesPerMonth, "chat messages a month"),
  ].join(", ");
}

export default function BillingPage() {
  const router = useRouter();
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [currentPlan, setCurrentPlan] = useState<PlanId>("free");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const [pendingPlan, setPendingPlan] = useState<PlanId | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const fetchUsage = useCallback(async () => {
    const usageRes = await fetch("/api/billing/upgrade");
    const usageData = await usageRes.json().catch(() => null);
    if (!usageRes.ok || !usageData?.success) {
      throw new Error(usageData?.error?.message || "Could not load your plan and usage.");
    }
    setUsage(usageData.data);
    if (isPlanId(usageData.data?.plan)) setCurrentPlan(usageData.data.plan);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      await fetchUsage();
    } catch (error) {
      console.error("Failed to fetch billing data:", error);
      setLoadError(error instanceof Error ? error.message : "Could not load your plan and usage.");
    } finally {
      setLoading(false);
    }
  }, [fetchUsage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const changePlan = async (planId: PlanId) => {
    if (planId === currentPlan) return;

    setLoadingPlan(planId);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/billing/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: planId }),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.success !== false) {
        // Use the plan the server saved so the "Current plan" badge updates without a reload
        const savedPlan = isPlanId(data?.data?.plan) ? data.data.plan : planId;
        setCurrentPlan(savedPlan);
        setSuccessMsg(`Plan changed to ${PLANS.find((p) => p.id === savedPlan)?.name ?? savedPlan}.`);
        setPendingPlan(null);
        try {
          await fetchUsage();
        } catch {
          // The plan change succeeded; usage numbers refresh on the next visit
        }
        router.refresh();
      } else {
        setErrorMsg(data?.error?.message || "Could not change your plan. Please try again.");
        setPendingPlan(null);
      }
    } catch (error) {
      console.error("Plan change error:", error);
      setErrorMsg("Could not change your plan. Please try again.");
      setPendingPlan(null);
    } finally {
      setLoadingPlan(null);
    }
  };

  const currentUsage = usage?.usage || { repositories: 0, prReviews: 0, messages: 0 };
  const planLimits = PLAN_LIMITS[currentPlan];
  const pending = PLANS.find((p) => p.id === pendingPlan);
  const isDowngrade = pendingPlan ? PLAN_ORDER.indexOf(pendingPlan) < PLAN_ORDER.indexOf(currentPlan) : false;

  const cycleToggle = (
    <div
      role="group"
      aria-label="Billing period"
      className="flex items-center bg-gray-100 dark:bg-gray-700 p-1 rounded-lg w-full sm:w-auto"
    >
      {(["monthly", "yearly"] as const).map((cycle) => (
        <button
          key={cycle}
          type="button"
          aria-pressed={billingCycle === cycle}
          onClick={() => setBillingCycle(cycle)}
          className={cn(
            "px-3 py-1.5 min-h-[36px] text-sm font-medium rounded-md transition-colors flex-1 sm:flex-none text-center",
            billingCycle === cycle
              ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          )}
        >
          {cycle === "monthly" ? (
            "Monthly"
          ) : (
            <>
              Yearly
              {YEARLY_SAVING > 0 && (
                <span className="text-[var(--success-text)] text-xs font-semibold ml-1">Save {YEARLY_SAVING}%</span>
              )}
            </>
          )}
        </button>
      ))}
    </div>
  );

  return (
    <PageContainer className="space-y-6 sm:space-y-8">
      <PageHeader
        icon={CreditCard}
        title="Billing & Plan"
        description="Your plan, usage and limits"
        actions={!loading && !loadError ? cycleToggle : undefined}
      >
        {!loading && !loadError && (
          <div className="mt-2">
            <StatusBadge tone={currentPlan === "free" ? "neutral" : "info"}>
              Current plan: {PLANS.find((p) => p.id === currentPlan)?.name}
            </StatusBadge>
          </div>
        )}
      </PageHeader>

      {loading ? (
        <LoadingState label="Loading your plan…" />
      ) : loadError ? (
        <div className={cardClass}>
          <ErrorState title="Could not load billing" message={loadError} onRetry={loadData} />
        </div>
      ) : (
        <>
          {/* Payments are not wired up yet: say so plainly */}
          <div className={cn(cardClass, "p-4 flex items-start gap-3")}>
            <Info className="w-5 h-5 text-[var(--primary-text)] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-medium text-gray-900 dark:text-white">Payments are not enabled yet</p>
              <p className="text-gray-600 dark:text-gray-400 mt-0.5">
                Plan changes are free for now and take effect immediately. No card is needed and nothing is charged.
              </p>
            </div>
          </div>

          {successMsg && (
            <InlineAlert tone="success" onDismiss={() => setSuccessMsg(null)}>
              {successMsg}
            </InlineAlert>
          )}

          {errorMsg && (
            <InlineAlert tone="error" onDismiss={() => setErrorMsg(null)}>
              {errorMsg}
            </InlineAlert>
          )}

          {/* Usage Section */}
          <section className={cn(cardClass, "p-4 sm:p-6")} aria-labelledby="usage-heading">
            <h2 id="usage-heading" className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-900 dark:text-white">
              <Zap className="w-5 h-5 text-[var(--warning-text)]" aria-hidden="true" />
              Current usage
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <UsageCard label="Repositories" used={currentUsage.repositories} limit={planLimits.repos} />
              <UsageCard label="PR reviews (this month)" used={currentUsage.prReviews} limit={planLimits.reviewsPerMonth} />
              <UsageCard label="Chat messages (this month)" used={currentUsage.messages} limit={planLimits.messagesPerMonth} />
            </div>
          </section>

          {/* Pricing Plans */}
          <section aria-label="Plans" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const isCurrentPlan = currentPlan === plan.id;
              const yearly = billingCycle === "yearly" && plan.yearlyPrice !== undefined;
              const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;
              const period = plan.monthlyPrice === 0 ? "forever" : yearly ? "/year" : "/month";
              const isUpgrade = PLAN_ORDER.indexOf(plan.id) > PLAN_ORDER.indexOf(currentPlan);
              const saving = yearlySavingPercent(plan);

              return (
                <div
                  key={plan.id}
                  className={cn(
                    "rounded-lg border p-6 flex flex-col h-full transition-colors",
                    isCurrentPlan
                      ? "border-[#4F46E5] dark:border-indigo-500 bg-[var(--primary-subtle)] ring-1 ring-[#4F46E5] dark:ring-indigo-500"
                      : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  )}
                >
                  <div className="mb-6">
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center",
                          isCurrentPlan
                            ? "bg-[#4F46E5] text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                        )}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      {isCurrentPlan ? (
                        <StatusBadge tone="success" icon={Check}>
                          Current
                        </StatusBadge>
                      ) : plan.popular ? (
                        <StatusBadge tone="info">Popular</StatusBadge>
                      ) : null}
                    </div>
                    <h3 className="text-lg font-bold mb-1 text-gray-900 dark:text-white">{plan.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 sm:min-h-10">{plan.description}</p>
                  </div>

                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-gray-900 dark:text-white">${price}</span>
                      <span className="text-gray-600 dark:text-gray-400">{period}</span>
                    </div>
                    {yearly && saving > 0 && (
                      <p className="text-xs text-[var(--success-text)] font-medium mt-1">Save {saving}% compared with monthly</p>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm text-gray-800 dark:text-gray-200">
                        <Check className="w-4 h-4 text-[var(--success-text)] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {plan.notIncluded.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm text-gray-500 dark:text-gray-400">
                        <X className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          <span className="sr-only">Not included: </span>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => setPendingPlan(plan.id)}
                    disabled={isCurrentPlan || loadingPlan !== null}
                    className={cn(
                      "w-full",
                      isCurrentPlan || !isUpgrade ? secondaryButtonClass : primaryButtonClass,
                      isCurrentPlan && "disabled:opacity-100 text-[var(--primary-text)] dark:text-[var(--primary-text)]"
                    )}
                  >
                    {loadingPlan === plan.id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Changing plan…
                      </>
                    ) : isCurrentPlan ? (
                      "Current plan"
                    ) : isUpgrade ? (
                      `Switch to ${plan.name}`
                    ) : (
                      `Downgrade to ${plan.name}`
                    )}
                  </button>
                </div>
              );
            })}
          </section>
        </>
      )}

      <ConfirmDialog
        isOpen={pending !== undefined}
        onClose={() => {
          if (loadingPlan === null) setPendingPlan(null);
        }}
        onConfirm={() => {
          if (pendingPlan) changePlan(pendingPlan);
        }}
        title={pending ? `Switch to ${pending.name}?` : "Change plan"}
        message={
          pending
            ? `${pending.name} includes ${planLimitSummary(pending.id)}.${
                isDowngrade
                  ? " Anything above the new limits stays, but you may not be able to add more until you are under them."
                  : ""
              } The change takes effect immediately and nothing is charged.`
            : ""
        }
        confirmText={pending ? `Switch to ${pending.name}` : "Confirm"}
        cancelText="Cancel"
        variant={isDowngrade ? "warning" : "default"}
        isLoading={loadingPlan !== null}
      />
    </PageContainer>
  );
}

function UsageCard({ label, used = 0, limit = 0 }: { label: string; used?: number; limit?: number }) {
  const isUnlimited = limit === -1;
  const percentage = isUnlimited || limit === 0 ? 0 : Math.min((used / limit) * 100, 100);

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</p>
        {isUnlimited ? (
          <StatusBadge tone="success">Unlimited</StatusBadge>
        ) : percentage >= 100 ? (
          <StatusBadge tone="error">Limit reached</StatusBadge>
        ) : percentage > 80 ? (
          <StatusBadge tone="error">Near limit</StatusBadge>
        ) : percentage > 60 ? (
          <StatusBadge tone="warning">High usage</StatusBadge>
        ) : null}
      </div>
      <div className="flex items-baseline gap-2 mb-3">
        <span className="text-3xl font-bold text-gray-900 dark:text-white">{used.toLocaleString()}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {isUnlimited ? "used" : `of ${limit.toLocaleString()}`}
        </span>
      </div>
      {!isUnlimited && (
        <div
          className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={limit}
          aria-valuenow={Math.min(used, limit)}
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              percentage > 80 ? "bg-[#EF4444]" : percentage > 60 ? "bg-[#F59E0B]" : "bg-[#10B981]"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  );
}
