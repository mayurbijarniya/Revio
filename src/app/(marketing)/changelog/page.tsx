"use client";

import { useState } from "react";
import {
  Shield,
  MessageSquare,
  GitPullRequest,
  Users,
  BarChart3,
  Bot,
  Code,
  Search,
  Sparkles,
  Rocket,
  Database,
  Brain,
  ChevronDown,
  Plug,
} from "lucide-react";

interface Release {
  version: string;
  date: string;
  title: string;
  description: string;
  type: "major" | "minor" | "patch";
  icon: React.ElementType;
  changes: {
    category: "added" | "improved" | "fixed" | "security";
    items: string[];
  }[];
}

const releases: Release[] = [
  {
    version: "3.5.2",
    date: "November 30, 2026",
    title: "App Polish & Fixes",
    description: "Every dashboard page now shares one layout, one set of status badges and the same dark-mode colors as the website, with clearer states, better accessibility and several bug fixes.",
    type: "patch",
    icon: Sparkles,
    changes: [
      {
        category: "improved",
        items: [
          "Same page header, width, cards, buttons and status badges on every dashboard page",
          "Dark mode uses the website's colors; status text is readable in light and dark mode",
          "One verdict vocabulary everywhere: Ready to merge, Changes requested, Comments",
          "Loading, empty and error states with Try again on every page",
          "Keyboard focus ring, labelled icon buttons, accessible dialogs, tabs and switches",
          "Settings tab is kept in the URL; chat tables scroll; diagrams follow dark mode",
        ],
      },
      {
        category: "fixed",
        items: [
          "Failed rule saves no longer discard your edits",
          "Hidden suppressions can be turned back on",
          "Billing shows the new plan right after a change, and asks before changing it",
          "Analytics dates no longer show one day early in US time zones",
          "Pending reviews update on their own; errors are shown instead of swallowed",
          "Repository webhook status reflects the real setup instead of always saying Active",
        ],
      },
    ],
  },
  {
    version: "3.5.1",
    date: "November 29, 2026",
    title: "Website Refresh",
    description: "A clearer, more accurate website: Claude Code and model choice on the landing page, a mobile menu, honest demos, rewritten Privacy, Terms and Security pages, and better dark mode and accessibility.",
    type: "patch",
    icon: Sparkles,
    changes: [
      {
        category: "added",
        items: [
          "Landing page: Claude Code (MCP) section, FAQ, closing call to action and 12 readable feature cards",
          "Demo: new Claude Code screen showing a review before push",
          "Mobile menu, plus Docs and Changelog links in the header",
          "Docs open the section in the link (for example /docs#mcp)",
        ],
      },
      {
        category: "improved",
        items: [
          "Hero shows GitHub pull requests and Claude Code feeding the same review engine",
          "Review preview shows a real inline comment and no longer covers the code on phones",
          "Privacy, Terms, Security, About and Integrations pages rewritten in plain language and kept accurate",
          "Brighter brand text color in dark mode for readable headings and links",
          "Animations pause when the system asks to reduce motion",
        ],
      },
      {
        category: "fixed",
        items: [
          "Demos no longer show \"Ready to merge\" next to security issues",
          "Security numbers corrected to 30 checks across 16 CWE types; removed claims Revio does not support",
          "Footer links that went nowhere, and plan details that did not match the product",
        ],
      },
    ],
  },
  {
    version: "3.5.0",
    date: "November 19, 2026",
    title: "Choose Your Review Model & Shorter GitHub Reviews",
    description: "Pick Google Gemini or DeepSeek for your PR reviews, get a shorter review on GitHub with the verdict first, and catch more pricing, access and injection bugs.",
    type: "minor",
    icon: Brain,
    changes: [
      {
        category: "added",
        items: [
          "Review Model setting (Settings → Account): Google Gemini or DeepSeek for GitHub, manual and Claude Code reviews",
          "If DeepSeek is slow or unavailable, the review is written with Gemini instead, so reviews never fail",
          "Offline evaluation can compare models with --provider google|deepseek",
        ],
      },
      {
        category: "improved",
        items: [
          "GitHub review leads with one line: verdict, risk, confidence and finding counts",
          "One findings table, most severe first; details and fixes live in the inline comments",
          "Minor suggestions, impact, diagrams, test gaps and highlights are collapsed",
          "Inline comments only for critical and warning findings, so the diff is not flooded with nitpicks",
          "Findings GitHub cannot attach to the diff are written out in full in the review",
          "Reviews check every change for client-controlled prices or discounts, missing ownership checks, actions that can run twice, and unvalidated numbers",
        ],
      },
      {
        category: "fixed",
        items: [
          "Issues no longer show rule labels the AI made up; only your custom rules and coding standards are shown as rules",
          "Review page shows when the PR was last reviewed, not when it was first reviewed",
        ],
      },
      {
        category: "security",
        items: [
          "SQL injection scan now catches interpolated SQL in typed query calls such as query<Row>(`... ${value}`)",
        ],
      },
    ],
  },
  {
    version: "3.4.0",
    date: "November 18, 2026",
    title: "Revio for Claude Code (MCP)",
    description: "Use Revio inside Claude Code: review your changes before you push, fix the issues Revio found on a pull request, check the impact of a change, and search your codebase, through a hosted MCP server with personal API keys.",
    type: "minor",
    icon: Plug,
    changes: [
      {
        category: "added",
        items: [
          "Hosted MCP server at /api/mcp: connect Claude Code with one command, nothing to install",
          "review_changes tool: reviews a local diff with the same analysis as a PR review (issues, risk, verdict, impact, test gaps) without posting to GitHub",
          "get_pr_review tool: fetches Revio's review of a pull request so Claude Code can fix the issues",
          "get_impact tool: callers, dependent files and entry points for files or functions",
          "search_codebase and list_repositories tools",
          "Review-my-changes prompt for Claude Code",
          "Personal API keys in Settings → API & MCP: create, copy once, revoke; only a hash of each key is stored",
          "Copy-ready setup for Claude Code and a shared .mcp.json for teams",
        ],
      },
      {
        category: "improved",
        items: [
          "Reviews requested through MCP count toward the monthly review limit and show in Settings and Billing usage",
          "Docs: new Claude Code (MCP) guide and troubleshooting entry",
        ],
      },
      {
        category: "security",
        items: [
          "API keys are 256-bit random values stored only as SHA-256 hashes, scoped to the owner's repositories and revocable instantly",
        ],
      },
    ],
  },
  {
    version: "3.3.0",
    date: "November 2, 2026",
    title: "Accurate PR Analysis, One Clear Verdict & Reliable Chat",
    description: "A rebuilt code graph that links calls across files and languages, PR-aware impact analysis, a single consistent review verdict, fixed chat history and limits, and a sturdier chat experience on desktop and mobile.",
    type: "minor",
    icon: Brain,
    changes: [
      {
        category: "added",
        items: [
          "Code graph links function calls across files through resolved imports for TypeScript/JavaScript, Python, Java, Rust, C/C++, Ruby and PHP; Go, Java, Kotlin, C# and Swift also see definitions in the same package",
          "PR-aware analysis: changed files are re-parsed at the PR head, so new, edited and removed functions get real callers and dependents",
          "Single review verdict: risk and recommendation are decided once and used by the GitHub review, the comment text, the dashboard and the confidence score",
          "Sequence diagrams built from real calls between the changed code and other files",
          "Chat plan limits enforced (monthly and hourly), with clear limit messages in the chat",
          "Full repo chat mode now includes the code relevant to each question, not just the file list",
          "Test coverage hints for Python and Go projects",
        ],
      },
      {
        category: "improved",
        items: [
          "Blast radius counts only the functions a PR actually changes and rates impact by downstream callers and dependent files",
          "Blast radius diagram shows only boxes and arrows that exist, labelled as structural impact",
          "Entry points exclude tests, private helpers, class methods and interfaces; JSX usage and constructors count as calls",
          "Adding new code (for example a constant) no longer marks every importing file as affected",
          "The AI sees line-numbered diffs, so issue line numbers and inline comments are accurate",
          "Confidence score is capped by the verdict and ignores scanner findings the AI rejected",
          "Docstring suggestions prefer exported functions in application code",
          "Test-gap hints skip routes, pages, scripts, config and type files",
          "Chat: errors and limit messages shown, typed question restored, URL updates after a new chat, Escape closes menus, IME-safe Enter",
          "Chat on mobile: New Chat opens the composer and the back button returns to the list",
          "Chat sidebar always lists pinned and open conversations; accessibility labels and dark mode fixes",
        ],
      },
      {
        category: "fixed",
        items: [
          "Risk shown as Low at the top of a review but High in its diagram",
          "Dashboard verdict could disagree with the AI recommendation",
          "Files larger than 32 KB were silently skipped by the code parser (graph and indexing)",
          "Callers and dependent files were always zero for most repositories",
          "Test functions were listed as entry points",
          "Chat history used the oldest messages instead of the most recent ones",
          "First chat question used a stricter search than follow-ups and often found no code",
          "A failed or interrupted chat reply left an unanswered question in the conversation",
          "Chat was blocked while a repository was being re-indexed",
          "One-line code blocks in chat rendered as inline code",
          "One invalid line number no longer drops every inline review comment",
          "Ignored paths now apply to every step of a review",
        ],
      },
      {
        category: "security",
        items: [
          "Next.js upgraded to 15.5.28, fixing critical image optimizer and server component advisories",
          "Dependency audit fixes applied (20 findings reduced to 5, none critical)",
        ],
      },
    ],
  },
  {
    version: "3.2.0",
    date: "June 21, 2026",
    title: "Repository Filtering, Dashboard Feedback & Review Polish",
    description: "Repository visibility filters, organization management improvements, dashboard feedback refinements, theme-aware chat code blocks, and clearer PR review verdicts.",
    type: "minor",
    icon: Rocket,
    changes: [
      {
        category: "added",
        items: [
          "Available repositories can now be filtered by All, Public, or Private visibility",
          "Repository visibility filtering is handled server-side with pagination, so Load more respects the selected filter",
          "Segmented visibility control added beside Refresh on the repository connection screen",
          "Organization management flows now include improved dashboard feedback for user actions",
        ],
      },
      {
        category: "improved",
        items: [
          "Dashboard typography refined for better readability across repository, review, and organization views",
          "Chat code blocks now render with better theme-aware styling in light and dark modes",
          "Review verdict messaging is aligned between the dashboard and GitHub comments",
          "Chat and complex reasoning model configuration updated for current review workflows",
          "Review prompt quality improved with better guidance and token tracking",
        ],
      },
      {
        category: "fixed",
        items: [
          "Repository visibility filter no longer only filters already-loaded repositories",
          "Rapid repository filter changes now cancel stale requests to keep the selected filter and results in sync",
          "PR review output consistency improved across re-review and GitHub posting flows",
        ],
      },
    ],
  },
  {
    version: "3.1.0",
    date: "April 4, 2026",
    title: "Chat Streaming, UI Polish & Embedding Reliability",
    description: "Streaming typewriter for first chat messages, full dark mode pass, tablet responsiveness, hero animation overhaul, pagination for repo list, and embedding token limit fix.",
    type: "minor",
    icon: Sparkles,
    changes: [
      {
        category: "added",
        items: [
          "Streaming typewriter effect now works from the very first message in a new conversation",
          "Bouncing typing indicator appears before first AI token arrives",
          "Auto-scroll to bottom during streaming, with scroll-to-bottom button when reading history",
          "Textarea auto-resize input with Shift+Enter for new lines, Enter to send",
          "Load more pagination for GitHub repository list — all repos across pages now accessible",
          "Conversation sidebar date grouping (Today / Yesterday / This week / Older) with Pinned section",
          "Error banner auto-dismisses after 5 seconds with manual X dismiss button",
          "Input auto-focuses after every message send",
          "Hero animation rebuilt for mobile/tablet — vertical SVG layout with animated particles matching desktop style",
        ],
      },
      {
        category: "improved",
        items: [
          "Centered navbar navigation with grid layout (logo left, nav center, user right)",
          "Icon-only navbar below 1280px — labels hidden at tablet/small laptop widths",
          "Full dark mode audit across every dashboard page, component, and marketing page",
          "Inline code rendered as bold indigo monospace — no gray box, cleaner reading",
          "Chat message spacing tightened from space-y-12 to space-y-6",
          "Code blocks use plain dark pre during streaming to eliminate white flash",
          "Org create modal URL prefix updated and border alignment fixed",
          "Mobile hero animation now mirrors desktop — same cards, paths, and particles in vertical layout",
          "Dashboard pages responsive for tablet (768–1279px) with proper grid stacking",
        ],
      },
      {
        category: "fixed",
        items: [
          "Embedding generation no longer fails on dense/minified files — inputs truncated to 6,000 chars before OpenAI API call",
          "First chat message no longer renders all at once — full SSE streaming from conversation creation",
          "Navbar background now matches page background in dark mode instead of GitHub black",
          "Scroll-to-bottom button anchored correctly to chat container",
          "Shiki code block background no longer flashes white during scroll (CSS specificity fix)",
          "Repo selector dropdown z-index corrected for chat page header",
        ],
      },
    ],
  },
  {
    version: "3.0.1",
    date: "February 23, 2026",
    title: "Indexing Reliability & Runtime Stability",
    description: "Reliability patch focused on indexing consistency, queue safety, and front-end status accuracy.",
    type: "patch",
    icon: Database,
    changes: [
      {
        category: "fixed",
        items: [
          "Queue job IDs are now sanitized to prevent invalid custom IDs during indexing/review dispatch",
          "Qdrant cleanup hardened with filePath payload index creation and fallback delete-by-IDs strategy",
          "Repository list and repository detail pages now auto-refresh indexing status without manual reload",
          "Improved disconnect + reconnect behavior for full collection reset and re-index visibility",
          "Reduced noisy standards detection logs for missing optional standards files",
        ],
      },
      {
        category: "improved",
        items: [
          "Tree-sitter import-query handling simplified for broader parser compatibility",
          "Background execution guidance clarified for `hybrid`, `queue`, and `serverless` modes",
          "Indexing progress UX now reflects pending/indexing transitions more reliably in dashboard views",
        ],
      },
    ],
  },
  {
    version: "3.0.0",
    date: "January 17, 2026",
    title: "AI Code Intelligence",
    description: "Major release with graph-based code understanding, confidence scoring, interactive bot, and learning system.",
    type: "major",
    icon: Brain,
    changes: [
      {
        category: "added",
        items: [
          "Graph-Based Code Analysis - AST parsing with function relationships and call path mapping",
          "Confidence Scoring (1-5) - Multi-factor merge readiness with issues, security, and complexity analysis",
          "Interactive @revio-bot - Natural language conversations in PR comments with explain/why/ignore/review commands",
          "Learning & Memory System - Auto-suppresses low-value noise based on team feedback patterns",
          "Blast Radius Visualization - Visual impact analysis showing affected functions and entry points",
          "Sequence Diagrams - Mermaid.js call flow visualizations for PR changes",
          "Auto Docstring Generation - AI-generated JSDoc with one-click GitHub suggestion apply",
          "Coding Standards Auto-Detection - Reads .claude.md, .cursorrules, agents.md for custom rules",
          "Test Coverage Analysis - Detects missing tests for changed files with suggested paths",
          "Mermaid Diagram Rendering - Reusable React component for visual diagrams",
          "Quality Trend Charts - Historical quality metrics over time in repository insights",
        ],
      },
      {
        category: "improved",
        items: [
          "Codebase Context Retrieval - Hybrid search with vector + keyword + graph traversal",
          "Impact Analysis - Direct callers, indirect callers, and entry point tracking",
          "Reviewer Service - Integrated learning context, blast radius, and sequence diagrams",
          "Dashboard Reviews - Filter by status/repository with confidence score badges",
          "Repository Insights - Quality scores, security scores, hotspots, and trends",
        ],
      },
      {
        category: "security",
        items: [
          "Standards Compliance Checking - Validates code against team coding standards",
          "Enhanced Security Patterns - 30 vulnerability checks with CWE/OWASP references",
        ],
      },
    ],
  },
  {
    version: "2.1.0",
    date: "January 8, 2026",
    title: "Documentation & Interactive Demo",
    description: "Comprehensive documentation, interactive demo, and improved code blocks.",
    type: "minor",
    icon: Code,
    changes: [
      {
        category: "added",
        items: [
          "Full documentation with sidebar navigation",
          "Interactive demo page with macOS window mockup",
          "Premium syntax highlighting using Shiki with Vesper theme",
          "Automatic file path extraction from code comments",
        ],
      },
      {
        category: "improved",
        items: [
          "Code block styling with proper dark theme",
          "Copy button on all code blocks",
          "Language labels and icons for code blocks",
        ],
      },
    ],
  },
  {
    version: "2.0.0",
    date: "January 6, 2026",
    title: "Enterprise Customization & UI Overhaul",
    description: "Top-to-bottom redesign of the review interface and the introduction of the Rule Engine.",
    type: "major",
    icon: Sparkles,
    changes: [
      {
        category: "added",
        items: [
          "Custom Review Rules - Define per-repo linting rules (no-console-log, secrets-check)",
          "Rule Engine with 8 pre-built templates",
          "Feedback Loop - Thumbs up/down on AI reviews",
          "Shareable Links - Unique URLs for every conversation",
          "Review Policies - Severity thresholds and blocking rules",
          "Review/Re-review buttons on detail pages",
        ],
      },
      {
        category: "improved",
        items: [
          "Refined chat interface focused on readability",
          "Multi-repo context retrieval optimization",
          "Repository detail page with equal-height columns",
          "Markdown rendering with vscDarkPlus theme",
        ],
      },
      {
        category: "fixed",
        items: [
          "Webhook signature validation for GitHub App",
          "Auth flow for returning users",
          "Console.log ESLint warnings",
        ],
      },
    ],
  },
  {
    version: "1.8.0",
    date: "December 28, 2025",
    title: "GitHub App Integration",
    description: "Revio Bot can now approve PRs, even your own - powered by GitHub App.",
    type: "minor",
    icon: Bot,
    changes: [
      {
        category: "added",
        items: [
          "Revio Bot GitHub App for enhanced PR reviews",
          "Bot can approve/request changes on any PR",
          "Settings page to manage GitHub App installation",
          "Webhook handling via GitHub App secret",
        ],
      },
      {
        category: "improved",
        items: [
          "Review posting uses bot when available",
          "Fallback to user token if bot not installed",
          "Better error handling for own-PR approval",
        ],
      },
      {
        category: "security",
        items: [
          "HMAC SHA-256 webhook signature verification",
          "Secure token storage with AES-256 encryption",
        ],
      },
    ],
  },
  {
    version: "1.7.0",
    date: "December 20, 2025",
    title: "Team Collaboration",
    description: "Organizations, team analytics, and activity feeds for collaborative code review.",
    type: "minor",
    icon: Users,
    changes: [
      {
        category: "added",
        items: [
          "Organizations with role-based access (owner, admin, member, viewer)",
          "Team member invitations by GitHub username",
          "Shared repository access within organizations",
          "Activity feed for team actions",
          "Team analytics and performance metrics",
          "Review assignment to team members",
        ],
      },
      {
        category: "improved",
        items: [
          "Dashboard navigation with organization switcher",
          "Repository sharing across team members",
        ],
      },
    ],
  },
  {
    version: "1.6.0",
    date: "December 15, 2025",
    title: "Analytics Dashboard",
    description: "Comprehensive analytics for tracking review performance and code quality trends.",
    type: "minor",
    icon: BarChart3,
    changes: [
      {
        category: "added",
        items: [
          "Analytics dashboard with date range picker",
          "Reviews over time visualization",
          "Feedback satisfaction metrics",
          "Repository insights with quality scores",
          "Issue severity and category breakdown",
          "Hotspot detection for problematic files",
          "Export analytics to CSV",
        ],
      },
      {
        category: "improved",
        items: [
          "Progress bar visualizations",
          "Top repositories by review count",
        ],
      },
    ],
  },
  {
    version: "1.5.0",
    date: "December 10, 2025",
    title: "Semantic Search & Vector Indexing",
    description: "Natural language search powered by vector embeddings and Qdrant.",
    type: "minor",
    icon: Search,
    changes: [
      {
        category: "added",
        items: [
          "Vector embedding with OpenAI text-embedding-3-small",
          "Qdrant vector database integration",
          "Hybrid search combining vector and keyword matching",
          "Faceted search filters (file types, code types, paths)",
          "Multi-repository context in chat",
        ],
      },
      {
        category: "improved",
        items: [
          "Search result ranking with diversity penalty",
          "File importance weighting for entry points",
          "Context retrieval for PR reviews",
        ],
      },
    ],
  },
  {
    version: "1.4.0",
    date: "December 5, 2025",
    title: "Security Scanning",
    description: "Automated security vulnerability detection integrated into PR reviews.",
    type: "minor",
    icon: Shield,
    changes: [
      {
        category: "added",
        items: [
          "Pattern-based security scanning",
          "Secrets detection (API keys, tokens, passwords)",
          "SQL injection vulnerability detection",
          "XSS vulnerability detection",
          "Command injection detection",
          "Weak cryptography warnings",
          "Security score calculation (0-100)",
          "CWE and OWASP references",
        ],
      },
      {
        category: "security",
        items: [
          "Critical issues block PR approval by default",
          "Security findings included in AI review context",
        ],
      },
    ],
  },
  {
    version: "1.3.0",
    date: "November 28, 2025",
    title: "Chat Interface Redesign",
    description: "Clean, minimal chat UI with improved markdown rendering and conversation management.",
    type: "minor",
    icon: MessageSquare,
    changes: [
      {
        category: "added",
        items: [
          "Conversation sidebar with history",
          "Multi-repository selector with checkboxes",
          "Export conversation as Markdown",
          "Copy markdown button in status bar",
          "Conversation URLs for direct sharing",
        ],
      },
      {
        category: "improved",
        items: [
          "User messages in white bordered containers",
          "AI responses flow on gray background",
          "Fixed bottom input with status bar",
          "Code blocks with syntax highlighting",
          "Inline code with gray monospace styling",
        ],
      },
    ],
  },
  {
    version: "1.2.0",
    date: "November 20, 2025",
    title: "PR Review Improvements",
    description: "Enhanced PR review workflow with manual triggers and detailed findings.",
    type: "minor",
    icon: GitPullRequest,
    changes: [
      {
        category: "added",
        items: [
          "Manual PR review trigger from dashboard",
          "Open PRs list in repository detail",
          "Review detail page with full findings",
          "Merge verdict calculation (Ready/Changes Required)",
          "Inline comments on GitHub PRs",
          "Risk level assessment (low/medium/high/critical)",
        ],
      },
      {
        category: "improved",
        items: [
          "Serverless-compatible review processing",
          "Immediate review visibility on dashboard",
          "Issues grouped by file in detail view",
        ],
      },
    ],
  },
  {
    version: "1.1.0",
    date: "November 12, 2025",
    title: "Incremental Indexing",
    description: "Smart indexing that only processes changed files for faster updates.",
    type: "minor",
    icon: Database,
    changes: [
      {
        category: "added",
        items: [
          "File hash comparison for change detection",
          "Incremental indexing (add/modify/delete)",
          "Force full index option",
          "Embedding cache with LRU eviction",
          "Background re-indexing via Vercel Cron",
        ],
      },
      {
        category: "improved",
        items: [
          "Parallel file processing (batches of 3)",
          "GitHub API-based indexing (no git binary)",
          "Automatic stale repository detection",
        ],
      },
    ],
  },
  {
    version: "1.0.0",
    date: "November 1, 2025",
    title: "Initial Release",
    description: "Launch of Revio - AI-powered code review platform.",
    type: "major",
    icon: Rocket,
    changes: [
      {
        category: "added",
        items: [
          "GitHub OAuth authentication",
          "Repository connection with webhook",
          "Automatic PR reviews on push",
          "Chat with codebase using natural language",
          "Vector-based code search",
          "Dashboard with stats and activity",
          "Billing page with Free/Pro/Team plans",
          "Settings page with usage tracking",
        ],
      },
      {
        category: "security",
        items: [
          "AES-256 encrypted token storage",
          "JWT session management",
          "CSRF protection for OAuth",
        ],
      },
    ],
  },
];

const categoryStyles = {
  added: {
    label: "Added",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/30",
  },
  improved: {
    label: "Improved",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
  fixed: {
    label: "Fixed",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  security: {
    label: "Security",
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
  },
};

function ReleaseCard({ release, isLatest }: { release: Release; isLatest: boolean }) {
  const [expanded, setExpanded] = useState(isLatest);
  const Icon = release.icon;

  return (
    <div className="relative pl-6 sm:pl-8 border-l border-[var(--code-border)]">
      {/* Timeline dot */}
      <div className={`absolute -left-1.5 top-0 w-3 h-3 rounded-full ring-4 ring-[var(--background)] ${
        isLatest ? "bg-[var(--primary)]" : "bg-[var(--code-border)]"
      }`} />

      {/* Date */}
      <span className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50 mb-2 sm:mb-3 block">
        {release.date.toUpperCase()}
      </span>

      {/* Version badge */}
      <div className={`inline-block px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-mono font-bold rounded-full mb-3 sm:mb-4 ${
        isLatest
          ? "bg-[var(--primary)]/10 text-[var(--primary-text)]"
          : "bg-[var(--code-bg)] text-[var(--foreground)]/70"
      }`}>
        v{release.version}
        {release.type === "major" && (
          <span className="ml-1.5 sm:ml-2 text-[9px] sm:text-[10px] opacity-60">MAJOR</span>
        )}
      </div>

      {/* Title and description */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left group"
      >
        <h3 className="text-base sm:text-xl font-bold mb-1.5 sm:mb-2 flex items-center gap-2 sm:gap-3 group-hover:text-[var(--primary-text)] transition-colors">
          <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          <span className="flex-1">{release.title}</span>
          <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </h3>
        <p className="text-[var(--foreground)]/60 text-xs sm:text-sm mb-3 sm:mb-4">
          {release.description}
        </p>
      </button>

      {/* Changes */}
      {expanded && (
        <div className="space-y-3 sm:space-y-4 mt-3 sm:mt-4 animate-in slide-in-from-top-2 duration-200">
          {release.changes.map((change, i) => {
            const style = categoryStyles[change.category];
            return (
              <div key={i}>
                <span className={`inline-block px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-mono font-bold rounded border mb-1.5 sm:mb-2 ${style.color} ${style.bg} ${style.border}`}>
                  {style.label}
                </span>
                <ul className="space-y-1 sm:space-y-1.5">
                  {change.items.map((item, j) => (
                    <li key={j} className="text-[var(--foreground)]/70 text-xs sm:text-sm flex items-start gap-1.5 sm:gap-2">
                      <span className="text-[var(--foreground)]/30 mt-0.5 sm:mt-1">-</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ChangelogPage() {
  return (
    <div className="w-full max-w-[1920px] mx-auto border-x border-[var(--code-border)] flex-1 bg-[var(--background)] flex flex-col">
      {/* Header */}
      <div className="border-b border-[var(--code-border)] p-4 sm:p-6 lg:p-8">
        <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-2 block">[ SYSTEM_UPDATES ]</span>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">CHANGELOG</h1>
        <p className="text-sm sm:text-base text-[var(--foreground)]/60 max-w-2xl">
          All notable changes to Revio. We follow semantic versioning and release updates regularly.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-b border-[var(--code-border)]">
        <div className="p-4 sm:p-6 border-r border-b sm:border-b-0 border-[var(--code-border)]">
          <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/40 mb-1 sm:mb-2">RELEASES</div>
          <div className="text-2xl sm:text-3xl font-bold">{releases.length}</div>
        </div>
        <div className="p-4 sm:p-6 border-b sm:border-b-0 sm:border-r border-[var(--code-border)]">
          <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/40 mb-1 sm:mb-2">LATEST</div>
          <div className="text-2xl sm:text-3xl font-bold">v{releases[0]?.version}</div>
        </div>
        <div className="p-4 sm:p-6 border-r border-[var(--code-border)]">
          <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/40 mb-1 sm:mb-2">MAJOR</div>
          <div className="text-2xl sm:text-3xl font-bold">{releases.filter(r => r.type === "major").length}</div>
        </div>
        <div className="p-4 sm:p-6">
          <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/40 mb-1 sm:mb-2">SINCE</div>
          <div className="text-2xl sm:text-3xl font-bold">Nov &apos;25</div>
        </div>
      </div>

      {/* Timeline */}
      <div className="p-4 sm:p-6 lg:p-12 flex-1">
        <div className="max-w-3xl space-y-8 sm:space-y-12">
          {releases.map((release, i) => (
            <ReleaseCard key={release.version} release={release} isLatest={i === 0} />
          ))}
        </div>
      </div>
    </div>
  );
}
