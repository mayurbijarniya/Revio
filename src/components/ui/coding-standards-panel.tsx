"use client";

import { useState } from "react";
import {
  FileCode2,
  RefreshCw,
  Check,
  X,
  AlertCircle,
  AlertOctagon,
  Info,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBadge, iconButtonClass, primaryButtonClass, secondaryButtonClass } from "@/components/ui/app-shell";

interface ParsedRule {
  category: string;
  rule: string;
  severity?: "critical" | "warning" | "suggestion";
}

interface CodingStandard {
  id: string;
  source: string;
  filePath: string;
  rulesCount: number;
  enabled: boolean;
  detectedAt: string;
  updatedAt: string;
  parsedRules?: ParsedRule[];
}

interface CodingStandardsPanelProps {
  repositoryId: string;
  initialStandards: CodingStandard[];
}

type PanelStatus = {
  type: "success" | "error" | "info";
  message: string;
};

const SOURCE_LABELS: Record<string, string> = {
  claude_md: "Claude Code (.claude.md)",
  cursorrules: "Cursor (.cursorrules)",
  agents_md: "Agents (agents.md)",
  windsurf: "Windsurf (.windsurf.md)",
  aider: "Aider (.aider)",
  ai_folder: "AI Folder (.ai/)",
  github_copilot: "GitHub Copilot",
};

export function CodingStandardsPanel({
  repositoryId,
  initialStandards,
}: CodingStandardsPanelProps) {
  const [standards, setStandards] = useState<CodingStandard[]>(initialStandards);
  const [isDetecting, setIsDetecting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [status, setStatus] = useState<PanelStatus | null>(null);

  const handleDetect = async () => {
    setIsDetecting(true);
    setStatus(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/standards`, {
        method: "POST",
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || "Failed to detect standards");
      }

      // Refresh standards list
      const refreshRes = await fetch(`/api/repos/${repositoryId}/standards`);
      const data = await refreshRes.json();
      if (data.success) {
        setStandards(data.data.standards);
      }
      const detectedCount = result.data?.standardsDetected ?? data.data?.standards?.length ?? 0;
      setStatus({
        type: detectedCount > 0 ? "success" : "info",
        message:
          detectedCount > 0
            ? `Detected ${detectedCount} coding standards file${detectedCount === 1 ? "" : "s"}.`
            : "Scan completed. No supported standards files were found on the default branch.",
      });
    } catch (error) {
      console.error("Failed to detect coding standards:", error);
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to detect coding standards. Please try again.",
      });
    } finally {
      setIsDetecting(false);
    }
  };

  const handleToggle = async (standardId: string, currentEnabled: boolean) => {
    setTogglingId(standardId);
    setStatus(null);
    try {
      const res = await fetch(`/api/repos/${repositoryId}/standards`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          standardId,
          enabled: !currentEnabled,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error?.message || "Failed to toggle standard");
      }

      // Update local state
      setStandards((prev) =>
        prev.map((s) =>
          s.id === standardId ? { ...s, enabled: !currentEnabled } : s
        )
      );
      setStatus({
        type: "success",
        message: `Coding standard ${currentEnabled ? "disabled" : "enabled"} for future PR reviews.`,
      });
    } catch (error) {
      console.error("Failed to toggle coding standard:", error);
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update standard. Please try again.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const getSeverityIcon = (severity?: string) => {
    switch (severity) {
      case "critical":
        return <AlertOctagon className="w-4 h-4 text-[var(--error-text)] shrink-0" aria-label="Critical" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-[var(--warning-text)] shrink-0" aria-label="Warning" />;
      default:
        return <Lightbulb className="w-4 h-4 text-[var(--primary-text)] shrink-0" aria-label="Suggestion" />;
    }
  };

  const statusStyles: Record<PanelStatus["type"], string> = {
    error: "bg-[var(--error-subtle)] text-[var(--error-text)] border-red-200 dark:border-red-900/60",
    success: "bg-[var(--success-subtle)] text-[var(--success-text)] border-green-200 dark:border-green-900/60",
    info: "bg-[var(--primary-subtle)] text-[var(--primary-text)] border-indigo-200 dark:border-indigo-900/60",
  };

  const detectLabel = isDetecting ? "Scanning..." : "Scan for standards";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">Coding Standards</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Standards files found in your repository and used in reviews
          </p>
        </div>
        {standards.length > 0 && (
          <button
            type="button"
            onClick={handleDetect}
            disabled={isDetecting}
            className={cn(secondaryButtonClass, "px-3 py-1.5")}
          >
            <RefreshCw className={cn("w-4 h-4", isDetecting && "animate-spin")} aria-hidden="true" />
            {detectLabel}
          </button>
        )}
      </div>

      {status && (
        <div
          role={status.type === "error" ? "alert" : "status"}
          className={cn("rounded-lg border px-3 py-2 text-sm", statusStyles[status.type])}
        >
          {status.message}
        </div>
      )}

      {standards.length === 0 ? (
        <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 text-center">
          <FileCode2 className="w-10 h-10 text-gray-400 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">No coding standards detected</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Add files like .claude.md, .cursorrules, or agents.md to your repository
          </p>
          <button type="button" onClick={handleDetect} disabled={isDetecting} className={cn(primaryButtonClass, "px-3 py-1.5")}>
            {isDetecting ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            )}
            {detectLabel}
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {standards.map((standard) => {
            const isExpanded = expandedId === standard.id;
            const isToggling = togglingId === standard.id;
            const label = SOURCE_LABELS[standard.source] || standard.source;
            const rulesId = `standard-rules-${standard.id}`;

            return (
              <li
                key={standard.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
              >
                <div className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <FileCode2 className="w-4 h-4 text-gray-400 shrink-0" aria-hidden="true" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">{label}</span>
                      {standard.enabled ? (
                        <StatusBadge tone="success" icon={Check}>
                          Enabled
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral" icon={X}>
                          Disabled
                        </StatusBadge>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono break-all">{standard.filePath}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {standard.rulesCount} {standard.rulesCount === 1 ? "rule" : "rules"} detected
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggle(standard.id, standard.enabled)}
                      disabled={isToggling}
                      aria-label={`${standard.enabled ? "Disable" : "Enable"} ${label}`}
                      className={cn(secondaryButtonClass, "px-3 py-1.5 text-xs min-w-[72px]")}
                    >
                      {isToggling ? (
                        <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                      ) : standard.enabled ? (
                        "Disable"
                      ) : (
                        "Enable"
                      )}
                    </button>
                    {standard.parsedRules && standard.parsedRules.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : standard.id)}
                        aria-expanded={isExpanded}
                        aria-controls={rulesId}
                        aria-label={isExpanded ? `Hide rules from ${label}` : `Show rules from ${label}`}
                        className={iconButtonClass}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && standard.parsedRules && (
                  <div
                    id={rulesId}
                    className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-4"
                  >
                    <h4 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-3">Rules found</h4>
                    <ul className="space-y-2 max-h-64 overflow-y-auto">
                      {standard.parsedRules.map((rule, idx) => (
                        <li
                          key={idx}
                          className="text-xs bg-white dark:bg-gray-800 p-2 rounded border border-gray-200 dark:border-gray-700"
                        >
                          <div className="flex items-start gap-2">
                            {getSeverityIcon(rule.severity)}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 dark:text-white mb-1">{rule.category}</p>
                              <p className="text-gray-600 dark:text-gray-400 break-words">{rule.rule}</p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="p-3 bg-[var(--primary-subtle)] border border-indigo-200 dark:border-indigo-900/60 rounded-lg flex items-start gap-2">
        <Info className="w-4 h-4 text-[var(--primary-text)] flex-shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-gray-700 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-white">How it works:</strong> Revio scans your repository for
          coding standards files (.claude.md, .cursorrules, agents.md and more) after each index. Enabled standards are
          included in all future reviews.
        </p>
      </div>
    </div>
  );
}
