"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import {
  BookOpen,
  Github,
  GitPullRequest,
  MessageSquare,
  FolderGit2,
  Settings,
  Users,
  Shield,
  Zap,
  Search,
  Bot,
  Terminal,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  FileCode,
  BarChart3,
  Plug,
} from "lucide-react";

type DocSection =
  | "getting-started"
  | "installation"
  | "github-connection"
  | "repository-indexing"
  | "pr-reviews"
  | "security-scanner"
  | "chat"
  | "mcp"
  | "organizations"
  | "analytics"
  | "custom-rules"
  | "settings"
  | "troubleshooting";

const sections: { id: DocSection; title: string; icon: React.ElementType }[] = [
  { id: "getting-started", title: "Getting Started", icon: BookOpen },
  { id: "installation", title: "Installation", icon: Terminal },
  { id: "github-connection", title: "GitHub Connection", icon: Github },
  { id: "repository-indexing", title: "Repository Indexing", icon: FolderGit2 },
  { id: "pr-reviews", title: "PR Reviews", icon: GitPullRequest },
  { id: "security-scanner", title: "Security Scanner", icon: Shield },
  { id: "chat", title: "Chat with Codebase", icon: MessageSquare },
  { id: "mcp", title: "Claude Code (MCP)", icon: Plug },
  { id: "organizations", title: "Organizations", icon: Users },
  { id: "analytics", title: "Team Analytics", icon: BarChart3 },
  { id: "custom-rules", title: "Custom Review Rules", icon: Bot },
  { id: "settings", title: "Settings", icon: Settings },
  { id: "troubleshooting", title: "Troubleshooting", icon: AlertTriangle },
];

// Language display names
const LANGUAGE_LABELS: Record<string, string> = {
  typescript: "TypeScript",
  javascript: "JavaScript",
  python: "Python",
  bash: "Bash",
  json: "JSON",
  http: "HTTP",
  text: "Plain Text",
  url: "URL",
  ts: "TypeScript",
  js: "JavaScript",
};

function CodeBlock({ code, language = "bash" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayLabel = LANGUAGE_LABELS[language] || language.toUpperCase();

  return (
    <div className="relative group my-3 sm:my-4 rounded-lg overflow-hidden border border-[#2d2d2d]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-1.5 sm:py-2 bg-[#1e1e1e] border-b border-[#2d2d2d]">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <FileCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#808080]" />
          <span className="font-mono text-[10px] sm:text-xs text-[#808080]">{displayLabel}</span>
        </div>
        <button
          onClick={handleCopy}
          className="p-1 sm:p-1.5 rounded hover:bg-[#2d2d2d] transition-colors"
          title={copied ? "Copied!" : "Copy code"}
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-400" />
          ) : (
            <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#808080] hover:text-[#cccccc]" />
          )}
        </button>
      </div>
      {/* Code Content */}
      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={language === "http" || language === "url" ? "text" : language}
          style={oneDark}
          customStyle={{
            margin: 0,
            padding: "0.75rem",
            fontSize: "0.75rem",
            lineHeight: "1.6",
            background: "#1e1e1e",
            borderRadius: 0,
          }}
          codeTagProps={{
            style: {
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', monospace",
            }
          }}
        >
          {code.trim()}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}

function DocHeading({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id} className="text-xl sm:text-2xl font-bold mt-8 sm:mt-12 mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 scroll-mt-24">
      <span className="w-6 sm:w-8 h-[2px] bg-[var(--primary)]"></span>
      {children}
    </h2>
  );
}

function DocSubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-base sm:text-lg font-bold mt-6 sm:mt-8 mb-3 sm:mb-4 text-[var(--foreground)]/90">
      {children}
    </h3>
  );
}

function DocParagraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm sm:text-base text-[var(--foreground)]/70 leading-relaxed mb-3 sm:mb-4">
      {children}
    </p>
  );
}

function DocList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 sm:space-y-2 mb-4 sm:mb-6">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 sm:gap-3 text-sm sm:text-base text-[var(--foreground)]/70">
          <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 mt-0.5 sm:mt-1 text-[var(--primary-text)] flex-shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DocNote({ type = "info", children }: { type?: "info" | "warning" | "success"; children: React.ReactNode }) {
  const styles = {
    info: "border-[var(--primary)] bg-[var(--primary)]/5",
    warning: "border-amber-500 bg-amber-500/5",
    success: "border-green-500 bg-green-500/5",
  };

  const icons = {
    info: <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--primary-text)] flex-shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 flex-shrink-0" />,
    success: <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />,
  };

  return (
    <div className={`border-l-4 ${styles[type]} p-3 sm:p-4 my-4 sm:my-6`}>
      <div className="flex items-start gap-2 sm:gap-3">
        {icons[type]}
        <div className="text-[var(--foreground)]/80 text-xs sm:text-sm">{children}</div>
      </div>
    </div>
  );
}

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<DocSection>("getting-started");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Open the section named in the URL hash (e.g. /docs#mcp) and follow hash changes
  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.slice(1);
      if (sections.some((section) => section.id === id)) {
        setActiveSection(id as DocSection);
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  const filteredSections = sections.filter(section =>
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-[1920px] mx-auto border-x border-[var(--code-border)] flex-1 bg-[var(--background)] no-footer">
      {/* Header */}
      <div className="border-b border-[var(--code-border)] p-4 sm:p-6 lg:p-8">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">DOCUMENTATION</h1>
        <p className="text-xs sm:text-sm text-[var(--foreground)]/50 mt-1">
          Everything you need to set up and master Revio.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-140px)]">
        {/* Sidebar */}
        <aside className={`lg:w-72 border-b lg:border-b-0 lg:border-r border-[var(--code-border)] lg:h-[calc(100vh-64px)] lg:sticky lg:top-16 overflow-hidden flex flex-col ${sidebarOpen ? "block" : "hidden lg:flex"}`}>
          <nav className="p-3 sm:p-4 flex-1 flex flex-col overflow-hidden">
            <div className="font-mono text-[9px] sm:text-[10px] text-[var(--foreground)]/30 mb-4 sm:mb-6 px-2 sm:px-3 uppercase tracking-[0.2em] font-bold">[ NAVIGATION ]</div>

            {/* Search Bar - Theme Compatible */}
            <div className="px-2 sm:px-3 mb-8">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--foreground)]/20 group-focus-within:text-[var(--primary-text)] transition-colors pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search docs..."
                  aria-label="Search documentation"
                  className="w-full bg-[var(--code-bg)] border border-[var(--code-border)] py-2.5 pl-9 pr-3 text-[10px] sm:text-xs font-mono text-[var(--foreground)] placeholder:text-[var(--foreground)]/20 focus:outline-none focus:border-[var(--primary)]/50 focus:ring-1 focus:ring-[var(--primary)]/10 transition-all rounded-sm"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 items-center opacity-10 group-focus-within:opacity-30 transition-opacity">
                  <span className="text-[9px] px-1 py-0 border border-[var(--code-border)] bg-[var(--background)] rounded">⌘</span>
                  <span className="text-[9px] px-1 py-0 border border-[var(--code-border)] bg-[var(--background)] rounded">K</span>
                </div>
              </div>
            </div>

            <ul className="space-y-0.5 sm:space-y-1 flex-1 overflow-y-auto pr-1">
              {filteredSections.length > 0 ? (
                filteredSections.map((section) => {
                  const Icon = section.icon;
                  const isActive = activeSection === section.id;
                  return (
                    <li key={section.id}>
                      <button
                        onClick={() => {
                          setActiveSection(section.id);
                          setSidebarOpen(false);
                          window.history.replaceState(null, "", `#${section.id}`);
                          window.scrollTo({ top: 0 });
                        }}
                        aria-current={isActive ? "page" : undefined}
                        className={`w-full flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-medium transition-colors text-left ${isActive
                          ? "bg-[var(--primary)] text-white"
                          : "text-[var(--foreground)]/70 hover:bg-[var(--code-bg)] hover:text-[var(--foreground)]"
                          }`}
                      >
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                        {section.title}
                      </button>
                    </li>
                  );
                })
              ) : (
                <div className="px-3 py-4 text-center">
                  <p className="text-[10px] font-mono text-[var(--foreground)]/30 uppercase tracking-widest">No results found</p>
                </div>
              )}
            </ul>

            {/* Quick Links */}
            <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-[var(--code-border)]">
              <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/40 mb-3 sm:mb-4 px-2 sm:px-3">[ QUICK_LINKS ]</div>
              <ul className="space-y-0.5 sm:space-y-1">
                <li>
                  <a
                    href="https://github.com/apps/revio-bot"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-[var(--foreground)]/70 hover:text-[var(--primary-text)] transition-colors"
                  >
                    <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Install Revio Bot
                    <ExternalLink className="w-3 h-3 ml-auto" />
                  </a>
                </li>
                <li>
                  <Link
                    href="/changelog"
                    className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-[var(--foreground)]/70 hover:text-[var(--primary-text)] transition-colors"
                  >
                    <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Changelog
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-12 max-w-4xl">
          {/* Getting Started */}
          {activeSection === "getting-started" && (
            <div>
              <DocHeading id="getting-started">Getting Started</DocHeading>
              <DocParagraph>
                Revio is an AI-powered code review platform that connects to your GitHub repositories,
                indexes your entire codebase using vector embeddings, and provides intelligent pull request
                reviews, bug detection, and natural language code search.
              </DocParagraph>

              <DocSubHeading>What is Revio?</DocSubHeading>
              <DocParagraph>
                Revio combines the power of large language models with deep codebase understanding to
                deliver context-aware code reviews. Unlike traditional linters, Revio understands your
                entire codebase and can identify issues that span multiple files.
              </DocParagraph>

              <DocSubHeading>Key Features</DocSubHeading>
              <DocList items={[
                "AI-Powered PR Reviews - Instant feedback with graph-based code understanding and one clear verdict",
                "Confidence Scoring (1-5) - Multi-factor merge readiness assessment",
                "Blast Radius Analysis - Callers, dependent files and entry points affected by the changed code",
                "Interactive @revio-bot - Natural language conversations in PR comments",
                "Learning System - Auto-adapts to your team's feedback patterns",
                "Auto Docstrings - AI-generated documentation with one-click apply",
                "Codebase Indexing - Vector embeddings for semantic code search",
                "Natural Language Chat - Ask questions about your code in plain English",
                "Custom Review Rules - Define your own patterns and standards",
                "Security Scanner - 30 checks across 16 CWE types",
                "Team Collaboration - Organizations with role-based access control",
                "Coding Standards Auto-Detection - Reads .claude.md, .cursorrules, and more",
              ]} />

              <DocNote type="info">
                Revio works best with repositories that have clear structure and good documentation.
                The AI learns from your existing code patterns.
              </DocNote>

              <DocSubHeading>Quick Start</DocSubHeading>
              <DocParagraph>
                Get up and running in less than 5 minutes:
              </DocParagraph>
              <DocList items={[
                "Sign in with your GitHub account",
                "Install the Revio Bot on your repositories",
                "Connect a repository from your dashboard",
                "Wait for indexing to complete",
                "Open a pull request and watch the magic happen!",
              ]} />
            </div>
          )}

          {/* Installation */}
          {activeSection === "installation" && (
            <div>
              <DocHeading id="installation">Installation</DocHeading>
              <DocParagraph>
                Revio is a cloud-hosted SaaS platform - there&apos;s nothing to install locally.
                However, you need to install the Revio Bot GitHub App to enable automated reviews.
              </DocParagraph>

              <DocSubHeading>Step 1: Sign In</DocSubHeading>
              <DocParagraph>
                Visit the Revio website and click &quot;Login with GitHub&quot;. You&apos;ll be redirected to
                GitHub to authorize the application.
              </DocParagraph>
              <CodeBlock code="https://revio.mayur.app/login" language="url" />

              <DocSubHeading>Step 2: Install the GitHub App</DocSubHeading>
              <DocParagraph>
                After signing in, you&apos;ll be prompted to install the Revio Bot GitHub App.
                This allows Revio to:
              </DocParagraph>
              <DocList items={[
                "Read repository contents for indexing",
                "Receive webhook events for PR updates",
                "Post review comments on pull requests",
                "Approve or request changes on PRs",
              ]} />

              <DocNote type="warning">
                The Revio Bot posts reviews as &quot;revio-bot[bot]&quot; - this allows it to approve
                your own PRs, which GitHub normally doesn&apos;t allow.
              </DocNote>

              <DocSubHeading>Step 3: Select Repositories</DocSubHeading>
              <DocParagraph>
                Choose which repositories you want Revio to access. You can select all repositories
                or choose specific ones. You can always change this later in GitHub settings.
              </DocParagraph>

              <DocSubHeading>Permissions Required</DocSubHeading>
              <DocList items={[
                "Repository contents (read) - For indexing code",
                "Pull requests (read/write) - For posting reviews",
                "Webhooks (read) - For receiving PR events",
                "Metadata (read) - For repository information",
              ]} />
            </div>
          )}

          {/* GitHub Connection */}
          {activeSection === "github-connection" && (
            <div>
              <DocHeading id="github-connection">GitHub Connection</DocHeading>
              <DocParagraph>
                Revio connects to GitHub using a GitHub App for enhanced security and functionality.
                This section covers how to manage your GitHub connection.
              </DocParagraph>

              <DocSubHeading>Connecting a Repository</DocSubHeading>
              <DocParagraph>
                From your dashboard, navigate to &quot;Repositories&quot; and click &quot;Connect Repository&quot;.
                You&apos;ll see a list of all repositories where the Revio Bot is installed.
              </DocParagraph>
              <DocList items={[
                "Use the All, Public, and Private filters to narrow available repositories before connecting",
                "Click 'Connect' next to any repository",
                "Revio will automatically start indexing the codebase",
                "A webhook is created to receive PR events",
                "Once indexed, automatic reviews are enabled",
              ]} />

              <DocSubHeading>Managing Installations</DocSubHeading>
              <DocParagraph>
                You can manage your GitHub App installation at any time:
              </DocParagraph>
              <CodeBlock
                code="https://github.com/settings/installations"
                language="url"
              />

              <DocSubHeading>Disconnecting a Repository</DocSubHeading>
              <DocParagraph>
                To disconnect a repository:
              </DocParagraph>
              <DocList items={[
                "Go to Dashboard → Repositories → Select Repository",
                "Click the 'Disconnect' button",
                "Confirm the action",
                "Repository-scoped data is deleted (vectors, indexed files, chats, reviews, code graph)",
              ]} />

              <DocNote type="warning">
                Disconnecting a repository permanently deletes repository-scoped data from the app database
                and vector index. This action cannot be undone.
              </DocNote>
            </div>
          )}

          {/* Repository Indexing */}
          {activeSection === "repository-indexing" && (
            <div>
              <DocHeading id="repository-indexing">Repository Indexing</DocHeading>
              <DocParagraph>
                Revio indexes your entire codebase to understand context and provide intelligent reviews.
                This process creates vector embeddings for semantic code search.
              </DocParagraph>

              <DocSubHeading>How Indexing Works</DocSubHeading>
              <DocList items={[
                "Revio fetches all files from your repository via GitHub API",
                "Code is chunked into logical segments (functions, classes, etc.)",
                "Each chunk is converted to vector embeddings using OpenAI",
                "Embeddings are stored in Qdrant vector database",
                "A code graph of functions, classes, imports and calls is built for impact analysis",
                "File hashes are tracked for incremental updates",
              ]} />

              <DocSubHeading>Code Graph</DocSubHeading>
              <DocParagraph>
                The code graph lets reviews show who calls the changed code and which files depend on it.
                Calls are linked across files through resolved imports for TypeScript/JavaScript, Python,
                Java, Rust, C/C++, Ruby and PHP. In Go, Java, Kotlin, C# and Swift, files in the same
                package also see each other&apos;s definitions. JSX usage (&lt;Component /&gt;) and
                constructors (new Class()) count as calls.
              </DocParagraph>

              <DocSubHeading>Supported Languages</DocSubHeading>
              <DocParagraph>
                Revio supports all major programming languages:
              </DocParagraph>
              <DocList items={[
                "TypeScript / JavaScript",
                "Python",
                "Go",
                "Rust",
                "Java",
                "C++",
                "C#",
                "Ruby",
                "PHP",
                "Swift",
              ]} />

              <DocSubHeading>Indexing Runtime Modes</DocSubHeading>
              <DocParagraph>
                Indexing can run in queue, serverless, or hybrid mode depending on your deployment.
              </DocParagraph>
              <DocList items={[
                "hybrid (recommended): queue-first with serverless fallback",
                "queue: queue-only, requires always-on workers",
                "serverless: direct execution without workers",
              ]} />

              <DocSubHeading>Index Status</DocSubHeading>
              <DocParagraph>
                Each repository has an index status:
              </DocParagraph>
              <DocList items={[
                "Pending - Waiting to be indexed",
                "Indexing - Currently processing files",
                "Indexed - Ready for reviews and chat",
                "Stale - Needs re-indexing (older than 7 days)",
                "Failed - Indexing encountered an error",
              ]} />

              <DocSubHeading>Re-indexing</DocSubHeading>
              <DocParagraph>
                You can manually trigger a re-index at any time from the repository detail page.
                Revio also automatically re-indexes stale repositories daily.
              </DocParagraph>
              <CodeBlock
                code={`// Automatic re-indexing runs daily at 3 AM UTC
// Triggered via Vercel Cron: /api/cron/reindex`}
                language="javascript"
              />

              <DocNote type="info">
                Incremental indexing only processes changed files, and the dashboard now updates index progress
                live without requiring a page refresh.
              </DocNote>

              <DocNote type="warning">
                After upgrading to v3.3, re-index existing repositories once so their code graph is rebuilt
                with cross-file call linking and files larger than 32 KB.
              </DocNote>
            </div>
          )}

          {/* PR Reviews */}
          {activeSection === "pr-reviews" && (
            <div>
              <DocHeading id="pr-reviews">PR Reviews</DocHeading>
              <DocParagraph>
                Revio automatically reviews pull requests using AI that understands your entire codebase.
                Reviews are posted as comments on GitHub and tracked in your dashboard.
              </DocParagraph>

              <DocSubHeading>Automatic Reviews</DocSubHeading>
              <DocParagraph>
                When a PR is opened or updated, Revio automatically:
              </DocParagraph>
              <DocList items={[
                "Fetches the PR diff from GitHub (ignored paths are skipped in every step)",
                "Retrieves relevant codebase context from vector DB",
                "Re-parses the changed files at the PR head and checks the code graph for callers and dependent files",
                "Runs security scanning on the added lines",
                "Generates a comprehensive review using the configured AI model",
                "Decides one final verdict and posts the review on GitHub, with inline comments on the changed lines",
              ]} />

              <DocSubHeading>Review Contents</DocSubHeading>
              <DocParagraph>
                Each review includes:
              </DocParagraph>
              <DocList items={[
                "Summary - Overall assessment of the PR",
                "Issues - Bugs, security flaws, and problems found, each with a suggested fix",
                "Highlights - Good practices observed in the code",
                "Risk Level - Low, Medium, High, or Critical",
                "Recommendation - Approve, Comment, or Request Changes",
                "Confidence Score - 1 to 5 stars for merge readiness",
                "Blast Radius - Changed functions, their callers, dependent files, and affected entry points",
                "Sequence Diagram - Real calls between the changed code and other files, when there are any",
                "Test Coverage - Changed source files that may need tests",
                "Docstring Suggestions - JSDoc for new exported functions, applied with one click on GitHub",
              ]} />

              <DocSubHeading>How the Verdict Is Decided</DocSubHeading>
              <DocParagraph>
                Every review has exactly one verdict, shown the same way on GitHub and in the dashboard:
              </DocParagraph>
              <DocList items={[
                "Risk is never lower than the issues imply: a critical issue means at least High, a warning at least Medium",
                "A wide structural impact (many callers or dependent files) can raise the risk by one level",
                "Revio never approves a PR with critical or warning issues, or with High risk",
                "With Block on Critical / Block on Security enabled, those issues always mean Request Changes",
                "The confidence score is capped by the verdict: Request Changes means at most 2 stars, High risk at most 3",
              ]} />

              <DocNote type="info">
                Blast radius measures structural impact only: how much other code depends on what changed.
                It is shown next to the verdict as a note, not as a second risk rating.
              </DocNote>

              <DocSubHeading>How the Review Looks on GitHub</DocSubHeading>
              <DocList items={[
                "One headline: verdict, risk, confidence and the number of findings",
                "A short summary and one findings table, most severe first",
                "Critical and warning findings are inline comments on the changed lines, each with a suggested fix",
                "Findings GitHub cannot attach to the diff are written out in full in the review",
                "Minor suggestions, impact, sequence diagram, test gaps and highlights are collapsed",
              ]} />

              <DocSubHeading>Review Model</DocSubHeading>
              <DocParagraph>
                In Settings → Account, choose the AI model for your reviews: Google Gemini (default, fast) or
                DeepSeek (reasons longer, takes 1–3 minutes). The choice applies to automatic and manual reviews on your
                repositories and to reviews from Claude Code. If DeepSeek is slow or unavailable, the review is written
                with Gemini instead, so a review never fails because of the model.
              </DocParagraph>

              <DocSubHeading>Manual Reviews</DocSubHeading>
              <DocParagraph>
                You can also trigger reviews manually:
              </DocParagraph>
              <DocList items={[
                "From Dashboard → Repos → [Repo] → Open PRs → Click 'Review'",
                "From Dashboard → Reviews → Click 'Re-review' on any PR",
                "From Review Detail page → Click 'Re-review' button",
              ]} />

              <DocSubHeading>Review Feedback</DocSubHeading>
              <DocParagraph>
                Help improve Revio by providing feedback on reviews:
              </DocParagraph>
              <DocList items={[
                "Thumbs up - The review was helpful",
                "Thumbs down - The review was not helpful",
                "Feedback is used to improve future reviews",
              ]} />

              <DocNote type="success">
                The Revio Bot can approve PRs even if you&apos;re the author - something GitHub
                doesn&apos;t normally allow with personal accounts.
              </DocNote>
            </div>
          )}

          {/* Security Scanner */}
          {activeSection === "security-scanner" && (
            <div>
              <DocHeading id="security-scanner">Security Scanner</DocHeading>
              <DocParagraph>
                Revio features a specialized security engine that runs alongside every PR review.
                It runs 30 pattern checks across 16 CWE types on the added lines, and the AI confirms or rejects each finding.
              </DocParagraph>

              <DocSubHeading>Core Protections</DocSubHeading>
              <DocList items={[
                "Hardcoded Secrets - Detection of API keys, tokens, and credentials in code",
                "SQL Injection - Identification of unparameterized database queries",
                "Cross-Site Scripting (XSS) - Catching unsafe rendering of user-controlled data",
                "Command Injection - Flagging dynamic code execution and shell commands built from input",
                "Weak Cryptography - Obsolete hashes (MD5, SHA1), weak ciphers and insecure randomness",
                "Insecure Configuration - JWT, CSRF, CORS wildcards, debug mode and disabled TLS checks",
              ]} />

              <DocSubHeading>Severity Levels</DocSubHeading>
              <DocParagraph>
                Security findings are categorized by severity to help you prioritize fixes:
              </DocParagraph>
              <DocList items={[
                "Critical - Immediate action required (e.g., leaked production keys)",
                "High - Significant security risk (e.g., SQLi or RCE vulnerabilities)",
                "Medium - Potential security issue or weak practice (e.g., insecure configuration)",
                "Low - Security best practice recommendation",
              ]} />

              <DocSubHeading>Your Code and AI Training</DocSubHeading>
              <DocParagraph>
                Revio does not use your code to train AI models. Code is sent to the AI provider only to write your
                reviews. Indexed code chunks are kept so reviews have context, and are deleted when you disconnect the repository.
              </DocParagraph>

              <DocNote type="info">
                You can configure minimum severity thresholds for security alerts in your Repository Settings.
              </DocNote>
            </div>
          )}

          {/* Chat */}
          {activeSection === "chat" && (
            <div>
              <DocHeading id="chat">Chat with Codebase</DocHeading>
              <DocParagraph>
                Ask questions about your code in natural language. Revio uses semantic search
                to find relevant code and provides context-aware answers.
              </DocParagraph>

              <DocSubHeading>Starting a Conversation</DocSubHeading>
              <DocList items={[
                "Go to Dashboard → Chat",
                "Select one or more repositories for context",
                "Type your question and press Enter",
                "Revio will search your codebase and respond",
              ]} />

              <DocSubHeading>Example Questions</DocSubHeading>
              <CodeBlock
                code={`// Find implementations
"Where is user authentication handled?"

// Understand architecture
"How does the API routing work?"

// Debug issues
"What could cause a null pointer in the checkout flow?"

// Learn codebase
"Explain how the payment processing works"`}
                language="text"
              />

              <DocSubHeading>Chat Modes</DocSubHeading>
              <DocParagraph>
                Choose a mode when starting a conversation. The mode stays fixed for that conversation.
              </DocParagraph>
              <DocList items={[
                "Smart - Searches for the code most relevant to each question. Fast and cost-efficient; best for specific questions",
                "Full - Adds the complete repository file structure to the relevant code. Best for architecture and \"what does this repo do?\" questions; uses more tokens",
              ]} />

              <DocSubHeading>Multi-Repository Context</DocSubHeading>
              <DocParagraph>
                Select multiple repositories to search across your entire codebase.
                This is useful for monorepos or microservices architectures.
              </DocParagraph>

              <DocSubHeading>Usage Limits</DocSubHeading>
              <DocParagraph>
                Chat messages count toward your plan:
              </DocParagraph>
              <DocList items={[
                "Free - 50 messages per month, 10 per hour",
                "Pro - 500 messages per month, 100 per hour",
                "Team - Unlimited",
              ]} />

              <DocSubHeading>Conversation Features</DocSubHeading>
              <DocList items={[
                "Markdown rendering with syntax highlighting",
                "Code blocks with copy button",
                "Conversation history saved automatically, including replies interrupted by a network error",
                "Follow-up questions keep the topic of the previous question",
                "Pin, rename and delete conversations",
                "Export conversations as Markdown",
                "Share conversations via URL",
              ]} />

              <DocNote type="info">
                Chat uses the same vector embeddings as PR reviews, so it understands
                your code at the same deep level.
              </DocNote>
            </div>
          )}

          {/* Claude Code (MCP) */}
          {activeSection === "mcp" && (
            <div>
              <DocHeading id="mcp">Claude Code (MCP)</DocHeading>
              <DocParagraph>
                Revio is available inside Claude Code as an MCP server. Review your changes before you
                push, fix the issues Revio found on a pull request, and check what depends on code before
                you change it, without leaving your editor.
              </DocParagraph>

              <DocSubHeading>Step 1: Create an API Key</DocSubHeading>
              <DocList items={[
                "Go to Dashboard → Settings → API & MCP",
                "Enter a name (for example \"My laptop - Claude Code\") and click Create key",
                "Copy the key right away: for your security it is shown only once",
                "Revoke a key at any time; it stops working immediately",
              ]} />

              <DocSubHeading>Step 2: Add Revio to Claude Code</DocSubHeading>
              <DocParagraph>
                Run this once in a terminal. Revio is a hosted server, so there is nothing to install.
                --scope user makes Revio available in all your projects.
              </DocParagraph>
              <CodeBlock
                code={`claude mcp add --transport http revio https://revio.mayur.app/api/mcp \\
  --header "Authorization: Bearer YOUR_REVIO_API_KEY" --scope user`}
                language="bash"
              />

              <DocSubHeading>Step 3: Check the Connection</DocSubHeading>
              <DocParagraph>
                In Claude Code, run /mcp. Revio should show as connected with five tools.
              </DocParagraph>

              <DocSubHeading>Sharing with a Team</DocSubHeading>
              <DocParagraph>
                Commit a .mcp.json file to your repository. Each teammate creates their own key and sets the
                REVIO_API_KEY environment variable, so no key is ever committed.
              </DocParagraph>
              <CodeBlock
                code={`{
  "mcpServers": {
    "revio": {
      "type": "http",
      "url": "https://revio.mayur.app/api/mcp",
      "headers": { "Authorization": "Bearer \${REVIO_API_KEY}" }
    }
  }
}`}
                language="json"
              />

              <DocSubHeading>Available Tools</DocSubHeading>
              <DocList items={[
                "review_changes - Reviews a diff from your machine (for example git diff main...HEAD) with the same analysis as a PR review: issues with file and line, risk, verdict, structural impact and test gaps. Nothing is posted to GitHub",
                "get_pr_review - Fetches Revio's review of a pull request so Claude can fix the reported issues",
                "get_impact - Callers, dependent files and entry points affected by changing files or functions",
                "search_codebase - Semantic code search across your indexed repositories",
                "list_repositories - Your connected repositories and their index status",
              ]} />

              <DocSubHeading>Example Requests</DocSubHeading>
              <CodeBlock
                code={`"Review my changes with Revio before I push"
"Fix the issues Revio found on PR #12 in acme/shop"
"What breaks if I change calculateDiscount in src/services/pricing.ts?"
"Search acme/shop for where refunds are calculated"`}
                language="text"
              />
              <DocParagraph>
                Claude Code also offers a ready-made prompt for reviews: type /mcp__revio__review-my-changes.
              </DocParagraph>

              <DocSubHeading>Limits and Security</DocSubHeading>
              <DocList items={[
                "Each review_changes call counts toward your plan's monthly review limit, and the hourly review limit applies",
                "A key only sees your own connected repositories",
                "Revio stores only a hash of each key, never the key itself",
                "You can have up to 10 active keys",
              ]} />

              <DocNote type="info">
                Impact analysis uses the last indexed version of your repository. Re-index after large
                changes on your main branch for the most accurate callers and dependents.
              </DocNote>
            </div>
          )}

          {/* Organizations */}
          {activeSection === "organizations" && (
            <div>
              <DocHeading id="organizations">Organizations</DocHeading>
              <DocParagraph>
                Create organizations to collaborate with your team. Share repositories,
                track activity, and manage access with role-based permissions.
              </DocParagraph>

              <DocSubHeading>Creating an Organization</DocSubHeading>
              <DocList items={[
                "Go to Dashboard → Organizations → Create Organization",
                "Enter a name and optional description",
                "You become the owner automatically",
                "Invite team members by GitHub username",
              ]} />

              <DocSubHeading>Member Roles</DocSubHeading>
              <DocList items={[
                "Owner - Full access, can delete organization",
                "Admin - Can manage members and repositories",
                "Member - Can view and review repositories",
                "Viewer - Read-only access",
              ]} />

              <DocSubHeading>Shared Repositories</DocSubHeading>
              <DocParagraph>
                Add repositories to your organization to share access with all members:
              </DocParagraph>
              <CodeBlock
                code={`// From organization page:
1. Click "Add Repository"
2. Select from connected repositories
3. All members can now view and review PRs`}
                language="text"
              />

              <DocSubHeading>Activity Feed</DocSubHeading>
              <DocParagraph>
                Track all organization activity:
              </DocParagraph>
              <DocList items={[
                "Repository additions and removals",
                "Member joins and role changes",
                "PR reviews completed",
                "Settings changes",
              ]} />
            </div>
          )}

          {/* Team Analytics */}
          {activeSection === "analytics" && (
            <div>
              <DocHeading id="analytics">Team Analytics</DocHeading>
              <DocParagraph>
                Revio provides deep insights into your team&apos;s development velocity and codebase health.
                Our analytics engine aggregates data from PR reviews, conversations, and repository metrics.
              </DocParagraph>

              <DocSubHeading>Key Metrics</DocSubHeading>
              <DocList items={[
                "Review Volume - Track the number of AI reviews over days, weeks, or months",
                "Feedback Satisfaction - Monitor helpfulness ratings from your team",
                "Issue Distribution - Breakdown of bugs vs. security flaws vs. style issues",
                "Hotspot Detection - Identify files that frequently trigger complex issues",
                "Team Velocity - Measure how quickly the AI processes and detects findings",
              ]} />

              <DocSubHeading>Code Quality Scores</DocSubHeading>
              <DocParagraph>
                Every repository is assigned a dynamic health score based on the frequency and severity
                of issues found in recent PRs. A higher score indicates a more stable, secure codebase.
              </DocParagraph>

              <DocSubHeading>Security Debt Tracking</DocSubHeading>
              <DocParagraph>
                Monitor your security debt in real-time. Revio tracks unresolved security findings
                across your entire organization, allowing you to prioritize fixes where they matter most.
              </DocParagraph>

              <DocNote type="success">
                Analytics data can be exported to CSV for custom reporting in external BI tools.
              </DocNote>
            </div>
          )}

          {/* Custom Rules */}
          {activeSection === "custom-rules" && (
            <div>
              <DocHeading id="custom-rules">Custom Review Rules</DocHeading>
              <DocParagraph>
                Define custom rules to enforce your team&apos;s coding standards.
                Rules can use regex patterns and are applied during every review.
              </DocParagraph>

              <DocSubHeading>Accessing Review Rules</DocSubHeading>
              <DocList items={[
                "Go to Dashboard → Repos → [Repository]",
                "Scroll to 'Review Settings'",
                "Click 'Advanced Review Rules'",
              ]} />

              <DocSubHeading>Rule Templates</DocSubHeading>
              <DocParagraph>
                Revio includes pre-built rule templates:
              </DocParagraph>
              <DocList items={[
                "No Console Logs - Flag console.log statements",
                "No TODO Comments - Detect unresolved TODOs",
                "No Hardcoded Secrets - Find API keys and passwords",
                "SQL Injection Prevention - Detect vulnerable queries",
                "Avoid var - Enforce let/const usage",
                "No Magic Numbers - Flag unexplained numeric literals",
                "Max Function Length - Limit function size",
                "Require Error Handling - Ensure try-catch blocks",
              ]} />

              <DocSubHeading>Creating Custom Rules</DocSubHeading>
              <CodeBlock
                code={`{
  "name": "No Hardcoded URLs",
  "description": "URLs should be in config files",
  "pattern": "https?://[^\\s]+",
  "category": "style",
  "severity": "warning",
  "message": "Move this URL to a configuration file"
}`}
                language="json"
              />

              <DocSubHeading>Severity Thresholds</DocSubHeading>
              <DocList items={[
                "Critical - Block merge, requires immediate fix",
                "Warning - Should be fixed before merge",
                "Suggestion - Nice to have improvements",
                "Info - Informational notes",
              ]} />

              <DocSubHeading>Focus Areas</DocSubHeading>
              <DocParagraph>
                Enable or disable review categories:
              </DocParagraph>
              <DocList items={[
                "Bug Detection",
                "Security Vulnerabilities",
                "Performance Issues",
                "Code Style",
                "Logic Errors",
                "Error Handling",
                "Testing Coverage",
                "Documentation",
              ]} />
            </div>
          )}

          {/* Settings */}
          {activeSection === "settings" && (
            <div>
              <DocHeading id="settings">Settings</DocHeading>
              <DocParagraph>
                Manage your account, subscription, and preferences from the Settings page.
              </DocParagraph>

              <DocSubHeading>Account Settings</DocSubHeading>
              <DocList items={[
                "View connected GitHub account",
                "Manage Revio Bot installation",
                "View account creation date",
              ]} />

              <DocSubHeading>Revio Bot Management</DocSubHeading>
              <DocParagraph>
                From Settings, you can:
              </DocParagraph>
              <DocList items={[
                "Install or update the Revio Bot on new repositories",
                "Open GitHub App settings to manage permissions",
                "View installation status",
              ]} />

              <DocSubHeading>Plan & Usage</DocSubHeading>
              <DocParagraph>
                View your current plan and usage statistics:
              </DocParagraph>
              <DocList items={[
                "Current plan (Free, Pro, Team)",
                "Repositories connected",
                "PR reviews this month",
                "Chat messages this month",
                "Usage limits and progress",
              ]} />

              <DocSubHeading>Repository Settings</DocSubHeading>
              <DocParagraph>
                Each repository has individual settings:
              </DocParagraph>
              <DocList items={[
                "Auto Review PRs - Toggle automatic reviews",
                "Ignored Paths - Skip certain files/folders",
                "Custom Review Rules - Define team standards",
                "Webhook Status - View connection health",
              ]} />
            </div>
          )}

          {/* Troubleshooting */}
          {activeSection === "troubleshooting" && (
            <div>
              <DocHeading id="troubleshooting">Troubleshooting</DocHeading>
              <DocParagraph>
                Common issues and their solutions.
              </DocParagraph>

              <DocSubHeading>Reviews Not Appearing</DocSubHeading>
              <DocList items={[
                "Check if the repository is connected in Dashboard → Repos",
                "Verify the webhook is active (should show 'Connected')",
                "Ensure the Revio Bot is installed on the repository",
                "Check if Auto Review is enabled in repository settings",
              ]} />

              <DocSubHeading>Indexing Failed</DocSubHeading>
              <DocList items={[
                "Repository may be too large - try excluding large folders",
                "Check if the repository has any content",
                "Try triggering a manual re-index",
                "Ensure the bot has read access to the repository",
              ]} />

              <DocSubHeading>Chat Not Finding Code</DocSubHeading>
              <DocList items={[
                "Ensure the repository has been indexed at least once (chat keeps working while it re-indexes)",
                "Try more specific queries",
                "Check if you've selected the correct repositories",
                "Re-index if the code was recently changed",
              ]} />

              <DocSubHeading>Chat Limit Reached</DocSubHeading>
              <DocList items={[
                "The message shows whether the monthly or the hourly limit was reached",
                "Hourly limits reset after an hour; monthly limits reset on the 1st",
                "Upgrade your plan in Dashboard → Billing for higher or unlimited usage",
              ]} />

              <DocSubHeading>Blast Radius Shows No Callers</DocSubHeading>
              <DocList items={[
                "Re-index the repository so its code graph is rebuilt with the latest analysis",
                "Callers are linked through imports; calls made through dynamic lookups may not be visible",
                "A change that only adds new code does not affect existing callers, so a small impact is expected",
              ]} />

              <DocSubHeading>Claude Code Cannot Connect to Revio</DocSubHeading>
              <DocList items={[
                "Run /mcp in Claude Code to see the connection status",
                "\"Missing or invalid Revio API key\": the key was mistyped or revoked; create a new one in Settings → API & MCP",
                "Check the header is exactly Authorization: Bearer <key> (no quotes around the key)",
                "\"Monthly review limit reached\": upgrade your plan in Billing or wait for next month",
              ]} />

              <DocSubHeading>Webhook Errors</DocSubHeading>
              <DocParagraph>
                If you see 401 or signature errors:
              </DocParagraph>
              <DocList items={[
                "The webhook secret may be misconfigured",
                "Check if there are duplicate webhooks in GitHub",
                "Remove old webhooks from repository settings",
                "Reinstall the Revio Bot",
              ]} />

              <DocSubHeading>Bot Can&apos;t Approve PRs</DocSubHeading>
              <DocList items={[
                "Ensure the Revio Bot is the latest version",
                "Check GitHub App permissions include 'Pull requests: Read & write'",
                "The bot should be able to approve any PR, including your own",
              ]} />

              <DocNote type="warning">
                If you continue to experience issues, check the browser console for errors
                or contact support with details about your repository and the issue.
              </DocNote>

              <DocSubHeading>Getting Help</DocSubHeading>
              <DocList items={[
                "GitHub Issues: Report bugs and feature requests",
                "Documentation: Check this guide for answers",
                "Community: Join discussions with other users",
              ]} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
