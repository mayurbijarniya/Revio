"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Sliders } from "lucide-react";
import { ReviewRulesEditor } from "@/components/ui/review-rules-editor";
import { LearningPanel } from "@/components/ui/learning-panel";
import { PageContainer, PageHeader, InlineAlert, StatusBadge, cardClass } from "@/components/ui/app-shell";
import { cn } from "@/lib/utils";
import { type ReviewSettings } from "@/types/review";

interface RulesPageProps {
  repositoryId: string;
  repositoryName: string;
  initialSettings: ReviewSettings;
}

type SaveStatus = { tone: "success" | "error"; message: string } | null;

const HELP_ITEMS = [
  "Create rules from templates or build your own from scratch",
  "Set a severity for each rule (critical, warning, suggestion, info)",
  "Assign a category (bug, security, performance, and more)",
  "Add a regex pattern to match specific code (optional)",
  "Turn rules on or off without deleting them",
  "Choose the minimum severity to report and when to request changes",
];

export function RulesPage({ repositoryId, repositoryName, initialSettings }: RulesPageProps) {
  const router = useRouter();
  const [reviewSettings, setReviewSettings] = useState<ReviewSettings>(initialSettings);
  const [isUpdating, setIsUpdating] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setReviewSettings(initialSettings);
  }, [initialSettings]);

  useEffect(() => () => {
    if (clearTimer.current) clearTimeout(clearTimer.current);
  }, []);

  // Rejects on failure so the editor keeps the unsaved changes in edit mode
  const handleSaveReviewRules = async (settings: ReviewSettings) => {
    setIsUpdating(true);
    setSaveStatus(null);
    if (clearTimer.current) clearTimeout(clearTimer.current);

    try {
      const res = await fetch(`/api/repos/${repositoryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewRules: settings }),
      });

      if (!res.ok) {
        const error = await res.json().catch(() => null);
        throw new Error(error?.error?.message || "Failed to save review rules");
      }

      setReviewSettings(settings);
      setSaveStatus({ tone: "success", message: "Review rules saved." });
      clearTimer.current = setTimeout(() => setSaveStatus(null), 3000);
      router.refresh();
    } catch (error) {
      console.error("Failed to save review rules:", error);
      throw error instanceof Error ? error : new Error("Failed to save review rules");
    } finally {
      setIsUpdating(false);
    }
  };

  const activeRuleCount = reviewSettings.customRules.filter((r) => r.enabled).length;

  return (
    <PageContainer>
      <Link
        href={`/dashboard/repos/${repositoryId}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 mb-4 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to repository
      </Link>

      <PageHeader
        icon={Sliders}
        title="Custom Review Rules"
        description={
          <>
            <span className="font-mono text-sm break-all">{repositoryName}</span>
            <span className="block mt-1">
              Rules, severity thresholds and focus areas here apply to every pull request review in this repository.
            </span>
          </>
        }
        actions={
          reviewSettings.customRules.length > 0 ? (
            <StatusBadge tone="info">
              {activeRuleCount} active {activeRuleCount === 1 ? "rule" : "rules"}
            </StatusBadge>
          ) : undefined
        }
      />

      {saveStatus && (
        <div className="mb-6">
          <InlineAlert tone={saveStatus.tone} onDismiss={() => setSaveStatus(null)}>
            {saveStatus.message}
          </InlineAlert>
        </div>
      )}

      <section className={cn(cardClass, "p-5 sm:p-6 mb-6")} aria-labelledby="review-config-heading">
        <h2 id="review-config-heading" className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
          Review Configuration
        </h2>
        <ReviewRulesEditor settings={reviewSettings} onSave={handleSaveReviewRules} isLoading={isUpdating} />
      </section>

      <section className={cn(cardClass, "p-5 sm:p-6 mb-6")}>
        <LearningPanel repositoryId={repositoryId} />
      </section>

      <section className="bg-[var(--primary-subtle)] rounded-lg border border-indigo-200 dark:border-indigo-900/60 p-5 sm:p-6">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-3">How custom rules work</h2>
        <ul className="list-disc pl-5 text-sm text-gray-700 dark:text-gray-300 space-y-1.5 marker:text-[var(--primary-text)]">
          {HELP_ITEMS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </PageContainer>
  );
}
