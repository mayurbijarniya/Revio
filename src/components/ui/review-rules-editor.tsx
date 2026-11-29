"use client";

import { useEffect, useId, useState } from "react";
import {
  Shield,
  Bug,
  Zap,
  Code,
  AlertTriangle,
  TestTube,
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  Check,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { InlineAlert, primaryButtonClass, secondaryButtonClass, iconButtonClass } from "@/components/ui/app-shell";
import {
  type ReviewSettings,
  type ReviewRule,
  REVIEW_RULE_TEMPLATES,
  SeverityLevels,
  IssueCategories,
  type SeverityLevel,
  type IssueCategory,
} from "@/types/review";

interface ReviewRulesEditorProps {
  settings: ReviewSettings;
  /** Should reject (throw) when saving fails, so unsaved edits are kept */
  onSave: (settings: ReviewSettings) => Promise<void>;
  isLoading?: boolean;
}

const categoryIcons: Record<IssueCategory, React.ElementType> = {
  bug: Bug,
  security: Shield,
  performance: Zap,
  style: Code,
  logic: AlertTriangle,
  error_handling: AlertTriangle,
  testing: TestTube,
  documentation: BookOpen,
};

const severityColors: Record<SeverityLevel, string> = {
  critical: "bg-[var(--error-subtle)] text-[var(--error-text)]",
  warning: "bg-[var(--warning-subtle)] text-[var(--warning-text)]",
  suggestion: "bg-[var(--primary-subtle)] text-[var(--primary-text)]",
  info: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
};

const inputClass =
  "w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]";
const fieldLabelClass = "block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1";

function labelFor(value: string) {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function ReviewRulesEditor({
  settings: initialSettings,
  onSave,
  isLoading = false,
}: ReviewRulesEditorProps) {
  const [settings, setSettings] = useState<ReviewSettings>(initialSettings);
  const [expandedRule, setExpandedRule] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newRule, setNewRule] = useState<Partial<ReviewRule> | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const idPrefix = useId();
  const templatesId = `${idPrefix}-templates`;

  useEffect(() => {
    setSettings(initialSettings);
    setIsEditing(false);
  }, [initialSettings]);

  const handleToggleCategory = (category: IssueCategory) => {
    const enabled = settings.enabledCategories.includes(category);
    setSettings({
      ...settings,
      enabledCategories: enabled
        ? settings.enabledCategories.filter((c) => c !== category)
        : [...settings.enabledCategories, category],
    });
    setIsEditing(true);
  };

  const handleToggleRule = (ruleId: string) => {
    setSettings({
      ...settings,
      customRules: settings.customRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    });
    setIsEditing(true);
  };

  const handleAddTemplate = (template: ReviewRule) => {
    if (settings.customRules.some((r) => r.id === template.id)) {
      return; // Already added
    }
    setSettings({
      ...settings,
      customRules: [...settings.customRules, { ...template, enabled: true }],
    });
    setShowTemplates(false);
    setIsEditing(true);
  };

  const handleRemoveRule = (ruleId: string) => {
    setSettings({
      ...settings,
      customRules: settings.customRules.filter((r) => r.id !== ruleId),
    });
    setIsEditing(true);
  };

  const handleAddCustomRule = () => {
    if (!newRule?.name || !newRule?.message) return;

    const rule: ReviewRule = {
      id: `custom-${Date.now()}`,
      name: newRule.name,
      description: newRule.description || "",
      enabled: true,
      pattern: newRule.pattern,
      category: newRule.category || "style",
      severity: newRule.severity || "warning",
      message: newRule.message,
    };

    setSettings({
      ...settings,
      customRules: [...settings.customRules, rule],
    });
    setNewRule(null);
    setIsEditing(true);
  };

  const handleSave = async () => {
    setSaveError(null);
    try {
      await onSave(settings);
      setIsEditing(false);
    } catch (error) {
      // Stay in edit mode so the user's changes are not lost
      setSaveError(error instanceof Error ? error.message : "Failed to save review rules");
    }
  };

  const handleReset = () => {
    setSettings(initialSettings);
    setIsEditing(false);
    setSaveError(null);
  };

  return (
    <div className="space-y-6">
      {/* Severity Settings */}
      <fieldset>
        <legend className="text-sm font-medium mb-3 text-gray-900 dark:text-gray-200">Severity Thresholds</legend>
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor={`${idPrefix}-min-severity`} className="text-sm text-gray-600 dark:text-gray-400">
              Minimum severity to report
            </label>
            <div className="relative">
              <select
                id={`${idPrefix}-min-severity`}
                value={settings.minSeverity}
                onChange={(e) => {
                  setSettings({
                    ...settings,
                    minSeverity: e.target.value as SeverityLevel,
                  });
                  setIsEditing(true);
                }}
                className="px-3 py-2 pr-8 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] appearance-none"
              >
                {SeverityLevels.map((level) => (
                  <option key={level} value={level}>
                    {labelFor(level)}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.blockOnCritical}
              onChange={(e) => {
                setSettings({ ...settings, blockOnCritical: e.target.checked });
                setIsEditing(true);
              }}
              className="w-4 h-4 rounded border-gray-300 accent-[#4F46E5] cursor-pointer"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">Request changes on critical issues</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.blockOnSecurity}
              onChange={(e) => {
                setSettings({ ...settings, blockOnSecurity: e.target.checked });
                setIsEditing(true);
              }}
              className="w-4 h-4 rounded border-gray-300 accent-[#4F46E5] cursor-pointer"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">Request changes on security issues</span>
          </label>
        </div>
      </fieldset>

      {/* Focus Categories */}
      <div role="group" aria-labelledby={`${idPrefix}-focus-heading`}>
        <h3 id={`${idPrefix}-focus-heading`} className="text-sm font-medium text-gray-900 dark:text-gray-200">
          Focus Areas
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 mb-3">
          Selected areas get extra attention in reviews.
        </p>
        <div className="flex flex-wrap gap-2">
          {IssueCategories.map((category) => {
            const Icon = categoryIcons[category];
            const isEnabled = settings.enabledCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isEnabled}
                onClick={() => handleToggleCategory(category)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-colors",
                  isEnabled
                    ? "bg-[#4F46E5] text-white"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                )}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                {labelFor(category)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Rules */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-medium text-gray-900 dark:text-gray-200">Custom Rules</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              aria-expanded={showTemplates}
              aria-controls={templatesId}
              className={cn(secondaryButtonClass, "px-3 py-1.5 text-xs")}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Templates
              {showTemplates ? (
                <ChevronUp className="w-3 h-3" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                setNewRule({
                  name: "",
                  description: "",
                  category: "style",
                  severity: "warning",
                  message: "",
                })
              }
              className={cn(primaryButtonClass, "px-3 py-1.5 text-xs")}
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Add Rule
            </button>
          </div>
        </div>

        {/* Templates dropdown */}
        {showTemplates && (
          <div
            id={templatesId}
            className="mb-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700"
          >
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Click a template to add it:</p>
            <div className="space-y-1">
              {REVIEW_RULE_TEMPLATES.filter((t) => !settings.customRules.some((r) => r.id === t.id)).map(
                (template) => {
                  const Icon = categoryIcons[template.category];
                  return (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => handleAddTemplate(template)}
                      className="w-full text-left p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Icon className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" />
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{template.name}</span>
                        <span className={cn("px-1.5 py-0.5 rounded text-xs", severityColors[template.severity])}>
                          {labelFor(template.severity)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-6">{template.description}</p>
                    </button>
                  );
                }
              )}
              {REVIEW_RULE_TEMPLATES.every((t) => settings.customRules.some((r) => r.id === t.id)) && (
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-2">
                  All templates have been added
                </p>
              )}
            </div>
          </div>
        )}

        {/* New rule form */}
        {newRule && (
          <div className="mb-4 p-4 bg-[var(--primary-subtle)] rounded-lg border border-indigo-200 dark:border-indigo-900/60">
            <h4 className="text-sm font-medium mb-3 text-gray-900 dark:text-gray-200">New Custom Rule</h4>
            <div className="space-y-3">
              <div>
                <label htmlFor={`${idPrefix}-rule-name`} className={fieldLabelClass}>
                  Rule name
                </label>
                <input
                  id={`${idPrefix}-rule-name`}
                  type="text"
                  placeholder="e.g., No direct database calls in components"
                  value={newRule.name || ""}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-rule-description`} className={fieldLabelClass}>
                  Description <span className="font-normal text-gray-500 dark:text-gray-400">(optional)</span>
                </label>
                <input
                  id={`${idPrefix}-rule-description`}
                  type="text"
                  value={newRule.description || ""}
                  onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-rule-pattern`} className={fieldLabelClass}>
                  Regex pattern <span className="font-normal text-gray-500 dark:text-gray-400">(optional)</span>
                </label>
                <input
                  id={`${idPrefix}-rule-pattern`}
                  type="text"
                  value={newRule.pattern || ""}
                  onChange={(e) => setNewRule({ ...newRule, pattern: e.target.value })}
                  className={cn(inputClass, "font-mono")}
                />
              </div>
              <div>
                <label htmlFor={`${idPrefix}-rule-message`} className={fieldLabelClass}>
                  Message shown when the rule is broken
                </label>
                <textarea
                  id={`${idPrefix}-rule-message`}
                  value={newRule.message || ""}
                  onChange={(e) => setNewRule({ ...newRule, message: e.target.value })}
                  rows={2}
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label htmlFor={`${idPrefix}-rule-category`} className={fieldLabelClass}>
                    Category
                  </label>
                  <div className="relative">
                    <select
                      id={`${idPrefix}-rule-category`}
                      value={newRule.category || "style"}
                      onChange={(e) => setNewRule({ ...newRule, category: e.target.value as IssueCategory })}
                      className={cn(inputClass, "pr-8 appearance-none")}
                    >
                      {IssueCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {labelFor(cat)}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <label htmlFor={`${idPrefix}-rule-severity`} className={fieldLabelClass}>
                    Severity
                  </label>
                  <div className="relative">
                    <select
                      id={`${idPrefix}-rule-severity`}
                      value={newRule.severity || "warning"}
                      onChange={(e) => setNewRule({ ...newRule, severity: e.target.value as SeverityLevel })}
                      className={cn(inputClass, "pr-8 appearance-none")}
                    >
                      {SeverityLevels.map((level) => (
                        <option key={level} value={level}>
                          {labelFor(level)}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500 dark:text-gray-400">
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setNewRule(null)} className={secondaryButtonClass}>
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleAddCustomRule}
                  disabled={!newRule.name || !newRule.message}
                  className={primaryButtonClass}
                >
                  Add Rule
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Rules list */}
        {settings.customRules.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
            No custom rules configured. Add from templates or create your own.
          </p>
        ) : (
          <ul className="space-y-2">
            {settings.customRules.map((rule) => {
              const Icon = categoryIcons[rule.category];
              const isExpanded = expandedRule === rule.id;
              const detailsId = `${idPrefix}-rule-${rule.id}`;
              const checkboxId = `${idPrefix}-enable-${rule.id}`;
              return (
                <li
                  key={rule.id}
                  className={cn(
                    "p-3 rounded-lg border transition-colors",
                    rule.enabled
                      ? "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      : "bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700"
                  )}
                >
                  <div className="flex items-start sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={() => handleToggleRule(rule.id)}
                        className="w-4 h-4 rounded border-gray-300 accent-[#4F46E5] cursor-pointer shrink-0"
                      />
                      <Icon className="w-4 h-4 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "text-sm font-medium cursor-pointer break-words min-w-0",
                          rule.enabled ? "text-gray-900 dark:text-gray-200" : "text-gray-500 dark:text-gray-400"
                        )}
                      >
                        {rule.name}
                        <span className="sr-only">{rule.enabled ? " (enabled)" : " (disabled)"}</span>
                      </label>
                      <span className={cn("px-1.5 py-0.5 rounded text-xs", severityColors[rule.severity])}>
                        {labelFor(rule.severity)}
                      </span>
                      {!rule.enabled && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">Disabled</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedRule(isExpanded ? null : rule.id)}
                        aria-expanded={isExpanded}
                        aria-controls={detailsId}
                        aria-label={isExpanded ? `Hide details for ${rule.name}` : `Show details for ${rule.name}`}
                        className={iconButtonClass}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(rule.id)}
                        aria-label={`Remove rule ${rule.name}`}
                        className={cn(iconButtonClass, "hover:text-[var(--error-text)] dark:hover:text-[var(--error-text)]")}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {isExpanded && (
                    <div id={detailsId} className="mt-3 sm:pl-7 space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      {rule.description && <p>{rule.description}</p>}
                      <p>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Category:</span>{" "}
                        {labelFor(rule.category)}
                      </p>
                      {rule.pattern && (
                        <p className="break-all">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Pattern:</span>{" "}
                          <code className="px-1 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 rounded text-xs font-mono">
                            {rule.pattern}
                          </code>
                        </p>
                      )}
                      <p>
                        <span className="font-medium text-gray-700 dark:text-gray-300">Message:</span> {rule.message}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {saveError && (
        <InlineAlert onDismiss={() => setSaveError(null)}>
          {saveError.replace(/\.$/, "")}. Your changes are still here, so you can try again.
        </InlineAlert>
      )}

      {/* Save/Reset buttons */}
      {isEditing && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
          <span className="mr-auto text-xs text-gray-500 dark:text-gray-400">You have unsaved changes</span>
          <button type="button" onClick={handleReset} disabled={isLoading} className={secondaryButtonClass}>
            Reset
          </button>
          <button type="button" onClick={handleSave} disabled={isLoading} className={primaryButtonClass}>
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" aria-hidden="true" />
            )}
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
}
