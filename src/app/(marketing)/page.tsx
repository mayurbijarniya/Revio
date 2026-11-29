"use client";

import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Cpu,
  Eye,
  FileCode,
  Github,
  MessageSquare,
  Search,
  Shield,
  SquareTerminal,
  Target,
  Users,
  Zap,
  Brain,
  type LucideIcon,
} from "lucide-react";
import { HeroAnimation } from "@/components/hero-animation";
import { TerminalPreview } from "@/components/terminal-preview";

const FEATURES: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: Target, title: "Context-aware reviews", desc: "Reviews every pull request with your whole codebase as context and catches bugs, logic errors and risky changes before they merge." },
  { icon: SquareTerminal, title: "Claude Code (MCP)", desc: "Review local changes before you push, fix the issues Revio found on a PR, and check impact, right inside Claude Code." },
  { icon: Cpu, title: "Code graph analysis", desc: "Links calls across files and languages, so each review knows the callers, dependents and entry points of the changed code." },
  { icon: Brain, title: "One clear verdict", desc: "Approve, comment or request changes, with a risk level and a 1–5 confidence score that always agree on GitHub and in the dashboard." },
  { icon: Eye, title: "Blast radius", desc: "Shows which functions and files depend on what changed, with a diagram in every review." },
  { icon: Shield, title: "Security scanner", desc: "30 checks across 16 CWE types: hardcoded secrets, SQL injection, XSS, command injection, weak crypto and unsafe config." },
  { icon: BrainCircuit, title: "Choose your model", desc: "Pick Google Gemini or DeepSeek for your reviews. If a model is slow or down, Revio falls back automatically." },
  { icon: MessageSquare, title: "@revio-bot in PRs", desc: "Reply to a review to ask why, get an explanation, ignore a type of finding or trigger a re-review." },
  { icon: Zap, title: "Learns from your team", desc: "Feedback and fixed findings tune future reviews, so low-value noise fades while security issues always stay." },
  { icon: Search, title: "Chat with your codebase", desc: "Ask how anything works across one or more repositories and get answers grounded in your code." },
  { icon: FileCode, title: "Rules and standards", desc: "Custom review rules per repository, plus coding standards picked up from CLAUDE.md, .cursorrules and AGENTS.md." },
  { icon: Users, title: "Built for teams", desc: "Organizations with roles, shared repositories, activity feeds and analytics on review quality over time." },
];

const STEPS = [
  { title: "Connect GitHub", desc: "Install the Revio app on the repositories you choose." },
  { title: "Revio indexes your code", desc: "Embeddings and a code graph, refreshed as the code changes." },
  { title: "Review before you push", desc: "Optional: ask Claude Code to review your local diff with Revio." },
  { title: "Every PR gets reviewed", desc: "A verdict, a findings table and inline comments on GitHub." },
];

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    blurb: "For hobby projects and individual developers.",
    features: ["2 connected repositories", "20 reviews / month", "50 chat messages / month", "Claude Code (MCP) reviews", "Community support"],
    cta: { label: "Start free", href: "/login" },
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    blurb: "For professional developers and freelancers.",
    features: ["10 connected repositories", "200 reviews / month", "500 chat messages / month", "Claude Code (MCP) reviews", "Deeper codebase context", "Custom review rules"],
    cta: { label: "Upgrade to Pro", href: "/dashboard/billing" },
    highlighted: true,
  },
  {
    name: "Team",
    price: "$49",
    blurb: "For small teams and startups.",
    features: ["Unlimited repositories", "Unlimited reviews", "Unlimited chat", "Claude Code (MCP) reviews", "Deepest codebase context", "Organizations and roles"],
    cta: { label: "Choose Team", href: "/dashboard/billing" },
    highlighted: false,
  },
];

const FAQS = [
  {
    q: "Do you store my code or train models on it?",
    a: "Revio stores what it needs to review your code: searchable chunks of indexed files and the code graph. Disconnecting a repository deletes them. Your code is sent to the AI provider only to generate your reviews and answers, and Revio does not use it to train models.",
  },
  {
    q: "Which AI models does Revio use?",
    a: "Reviews use Google Gemini by default. You can switch to DeepSeek in Settings; if DeepSeek is slow or unavailable, Revio uses Gemini instead so a review never fails. Search uses OpenAI embeddings.",
  },
  {
    q: "Does it work with private repositories?",
    a: "Yes. Revio reads only the repositories you install the GitHub app on, and its access tokens are encrypted at rest.",
  },
  {
    q: "How do I use Revio in Claude Code?",
    a: "Create an API key in Settings → API & MCP and run the one-line command shown there. Then ask Claude Code to review your changes with Revio. The same command works for every project on your machine.",
  },
  {
    q: "Which languages are supported?",
    a: "TypeScript, JavaScript, Python, Go, Rust, Java, C and C++, C#, Ruby, PHP and Swift. Calls are linked across files for most of them.",
  },
];

export default function Home() {
  return (
    <div className="w-full max-w-[1920px] mx-auto border-x border-[var(--code-border)]">
      {/* Announcement Bar */}
      <Link href="/changelog" className="block border-b border-[var(--code-border)] py-2 px-4 sm:px-6 bg-[var(--code-bg)] hover:bg-[var(--code-bg)]/80 transition-colors">
        <p className="font-mono text-[10px] sm:text-xs font-medium text-[var(--foreground)]/70 uppercase tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 bg-[var(--primary)] inline-block flex-shrink-0" />
          <span className="truncate">New in v3.5 · Choose your review model · Shorter GitHub reviews · Revio in Claude Code</span>
          <ArrowRight className="w-3 h-3 flex-shrink-0 ml-auto" />
        </p>
      </Link>

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[60vh] lg:min-h-[80vh] border-b border-[var(--code-border)]">
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-16 border-b lg:border-b-0 lg:border-r border-[var(--code-border)] relative">
          <div className="absolute top-4 left-4 sm:top-6 sm:left-6">
            <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] bg-[var(--primary-subtle)] px-2 py-1 border border-[var(--primary)]/20">
              [ AI CODE REVIEW ]
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tighter mb-6 sm:mb-8 mt-10 sm:mt-12 leading-[0.85] animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-forwards">
            <span className="block [word-spacing:-0.15em]">SHIP CODE</span>
            <span className="text-[var(--primary-text)] block">WITH</span>
            <span className="text-[var(--primary-text)] block">CONFIDENCE</span>
          </h1>

          <p className="text-base sm:text-xl text-[var(--foreground)]/75 max-w-lg mb-8 sm:mb-10 font-light leading-relaxed">
            The code review agent that understands your whole codebase. Catch bugs, security flaws and
            logic errors on every pull request, or before you even push, in Claude Code.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <a href="/login" className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-[var(--foreground)] text-[var(--background)] font-mono text-xs sm:text-sm font-bold tracking-wide hover:bg-[var(--primary)] hover:text-white transition-colors whitespace-nowrap">
              <Github className="w-4 h-4 mr-2 sm:mr-3" />
              Connect GitHub
            </a>
            <Link href="/demo" className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 border border-[var(--code-border)] bg-[var(--background)] text-[var(--foreground)] font-mono text-xs sm:text-sm font-bold tracking-wide hover:bg-[var(--code-bg)] transition-colors whitespace-nowrap">
              View demo
            </Link>
          </div>
          <p className="mt-4 font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50">
            Free plan · No credit card · Private repositories supported
          </p>
        </div>

        <div className="relative bg-[var(--code-bg)] overflow-hidden flex items-center justify-center min-h-[350px] sm:min-h-[400px] lg:min-h-[500px]">
          <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
            <span className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50">
              [ HOW REVIO WORKS ]
            </span>
          </div>
          <div className="relative w-full h-full">
            <HeroAnimation />
          </div>
          <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 font-mono text-[8px] sm:text-[10px] text-[var(--foreground)]/40">
            GitHub PRs and Claude Code share one review engine
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="border-b border-[var(--code-border)] bg-[var(--background)]">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {[
            { label: "LANGUAGES", value: "10+" },
            { label: "TYPICAL REVIEW", value: "< 1 min" },
            { label: "SECURITY CHECKS", value: "30" },
            { label: "TO START", value: "$0" },
          ].map((metric, i) => (
            <div
              key={metric.label}
              className={`p-4 sm:p-6 lg:p-8 border-[var(--code-border)] ${i % 2 === 0 ? "border-r" : ""} ${i === 1 ? "md:border-r" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}
            >
              <div className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50 mb-1 sm:mb-2">[ {metric.label} ]</div>
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold">{metric.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Review preview */}
      <section className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 border-b border-[var(--code-border)] bg-[var(--code-bg)]/30">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
            <div>
              <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-2 block">[ REVIEW PREVIEW ]</span>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight max-w-xl">
                FINDINGS ON THE EXACT LINE, WITH THE FIX
              </h2>
            </div>
            <span className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50">[ v3.5 ]</span>
          </div>

          <div className="relative rounded-sm border border-[var(--code-border)] bg-[var(--background)] shadow-2xl overflow-hidden hover:border-[var(--primary)] transition-colors duration-500">
            <div className="sm:aspect-[16/10] lg:aspect-[16/9] relative bg-[#0d1117]">
              <TerminalPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="border-b border-[var(--code-border)] scroll-mt-24" aria-labelledby="features-title">
        <div className="px-6 sm:px-10 lg:px-16 pt-12 sm:pt-16 pb-8 border-b border-[var(--code-border)]">
          <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-2 block">[ FEATURES ]</span>
          <h2 id="features-title" className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">EVERYTHING A REVIEWER NEEDS</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, i) => (
            <div
              key={feature.title}
              className={`group p-6 sm:p-8 lg:p-10 border-b border-[var(--code-border)] hover:bg-[var(--code-bg)] transition-colors ${i % 2 === 0 ? "sm:border-r" : "sm:border-r-0"} ${i % 3 !== 2 ? "lg:border-r" : "lg:border-r-0"}`}
            >
              <div className="flex items-center gap-3 mb-3 sm:mb-4">
                <div className="w-10 h-10 bg-[var(--background)] border border-[var(--code-border)] flex items-center justify-center shrink-0 group-hover:border-[var(--primary)] transition-colors">
                  <feature.icon className="w-5 h-5 text-[var(--primary-text)]" />
                </div>
                <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--foreground)]/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-[var(--foreground)]/65 text-xs sm:text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="grid grid-cols-1 lg:grid-cols-12 border-b border-[var(--code-border)] lg:min-h-[600px] scroll-mt-24">
        <div className="lg:col-span-5 p-6 sm:p-10 lg:p-16 border-b lg:border-b-0 lg:border-r border-[var(--code-border)] flex flex-col justify-center bg-[var(--background)]">
          <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-3 sm:mb-4">[ WORKFLOW ]</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">ZERO CONFIGURATION</h2>
          <p className="text-sm sm:text-base text-[var(--foreground)]/70 mb-6 sm:mb-8">
            Revio connects directly to GitHub. No CI pipeline to set up, and the same review runs in Claude Code.
          </p>
          <ol className="space-y-4 sm:space-y-5">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3 sm:gap-4">
                <div className="w-7 h-7 sm:w-8 sm:h-8 border border-[var(--code-border)] flex items-center justify-center font-mono text-xs sm:text-sm bg-[var(--code-bg)] flex-shrink-0">
                  {i + 1}
                </div>
                <div>
                  <div className="font-medium text-sm sm:text-base">{step.title}</div>
                  <div className="text-xs sm:text-sm text-[var(--foreground)]/60">{step.desc}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-7 bg-[var(--code-bg)] flex items-center justify-center p-4 sm:p-8 lg:p-12">
          <div className="w-full max-w-lg bg-[#0d1117] rounded-lg shadow-2xl p-4 sm:p-6 border border-gray-800 font-mono text-[10px] sm:text-xs text-gray-300">
            <div className="flex gap-1.5 sm:gap-2 mb-3 sm:mb-4" aria-hidden="true">
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500" />
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500" />
              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-green-500" />
            </div>
            <div className="space-y-1.5 sm:space-y-2 overflow-x-auto">
              <p className="text-gray-500"># 1. Before you push, in Claude Code</p>
              <p className="whitespace-nowrap"><span className="text-teal-400">&gt;</span> Review my changes with Revio</p>
              <p className="text-red-400 whitespace-nowrap">  Changes requested · Risk: High · Confidence 2/5</p>
              <p className="text-amber-300 whitespace-nowrap">  Critical · orders.ts:31 · any user can read any order</p>
              <p className="whitespace-nowrap"><span className="text-teal-400">&gt;</span> Fix it and review again</p>
              <p className="text-green-400 whitespace-nowrap">  Ready to merge · Risk: Low · Confidence 5/5</p>
              <br />
              <p className="text-gray-500"># 2. Open the pull request</p>
              <p className="whitespace-nowrap"><span className="text-blue-400">➜</span> <span className="text-gray-400">~</span> git push origin feature/orders</p>
              <p className="animate-pulse whitespace-nowrap text-gray-400">Revio is reviewing pull request #42...</p>
              <p className="text-green-400 font-bold whitespace-nowrap">[REVIEW POSTED] Ready to merge · No issues found</p>
            </div>
          </div>
        </div>
      </section>

      {/* Claude Code (MCP) */}
      <section id="claude-code" className="grid grid-cols-1 lg:grid-cols-2 border-b border-[var(--code-border)] scroll-mt-24">
        <div className="p-6 sm:p-10 lg:p-16 border-b lg:border-b-0 lg:border-r border-[var(--code-border)] flex flex-col justify-center">
          <span className="font-mono text-[10px] sm:text-xs font-medium text-[var(--primary-text)] mb-3 sm:mb-4">[ CLAUDE CODE · MCP ]</span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6">REVIEW BEFORE YOU PUSH</h2>
          <p className="text-sm sm:text-base text-[var(--foreground)]/70 mb-6">
            Revio runs as a hosted MCP server. Add it to Claude Code once and every project on your machine can
            use the same review engine as your pull requests. Nothing to install.
          </p>
          <ul className="space-y-2.5 text-sm">
            {[
              ["review_changes", "review your local diff, nothing posted to GitHub"],
              ["get_pr_review", "fetch a PR's findings so Claude can fix them"],
              ["get_impact", "callers and dependents before you change code"],
              ["search_codebase", "semantic search across your repositories"],
            ].map(([tool, desc]) => (
              <li key={tool} className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--primary-text)] shrink-0 mt-0.5" />
                <span><code className="font-mono font-semibold">{tool}</code> <span className="text-[var(--foreground)]/65">· {desc}</span></span>
              </li>
            ))}
          </ul>
          <Link href="/docs#mcp" className="mt-8 inline-flex items-center gap-2 font-mono text-xs sm:text-sm font-bold text-[var(--primary-text)] hover:underline">
            Read the setup guide <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="bg-[var(--code-bg)] flex items-center justify-center p-4 sm:p-8 lg:p-12">
          <div className="w-full max-w-lg space-y-3">
            <div className="bg-[#0d1117] rounded-lg border border-gray-800 p-4 font-mono text-[10px] sm:text-xs text-gray-300 overflow-x-auto">
              <p className="text-gray-500 mb-2"># one time: create a key in Settings → API &amp; MCP</p>
              <p className="whitespace-nowrap">claude mcp add --transport http revio \</p>
              <p className="whitespace-nowrap pl-4">https://revio.mayur.app/api/mcp \</p>
              <p className="whitespace-nowrap pl-4">--header &quot;Authorization: Bearer $REVIO_API_KEY&quot; \</p>
              <p className="whitespace-nowrap pl-4">--scope user</p>
            </div>
            <div className="bg-[#0d1117] rounded-lg border border-gray-800 p-4 font-mono text-[10px] sm:text-xs text-gray-300">
              <p className="text-gray-500 mb-2"># then, in any repository</p>
              <p><span className="text-teal-400">&gt;</span> /mcp__revio__review-my-changes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-12 sm:py-16 lg:py-24 border-b border-[var(--code-border)] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <span className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50 uppercase mb-3 sm:mb-4 block">[ PRICING ]</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-mono uppercase tracking-tight">Scale with your team</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col h-full p-5 sm:p-6 lg:p-8 border transition-colors ${
                  plan.highlighted
                    ? "border-[var(--primary)] bg-[var(--primary-subtle)]"
                    : "border-[var(--code-border)] hover:border-[var(--primary)]"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute top-0 right-0 bg-[var(--primary)] text-white text-[9px] sm:text-[10px] font-bold px-2 py-1 uppercase">Most popular</div>
                )}
                <h3 className={`font-mono font-bold text-base sm:text-lg mb-2 uppercase ${plan.highlighted ? "text-[var(--primary-text)]" : ""}`}>{plan.name}</h3>
                <div className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6">
                  {plan.price}
                  <span className="text-sm sm:text-base font-normal text-[var(--foreground)]/50">/mo</span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--foreground)]/65 mb-6 sm:mb-8">{plan.blurb}</p>
                <ul className="space-y-3 sm:space-y-4 text-xs sm:text-sm mb-6 sm:mb-8 flex-grow">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 sm:gap-3">
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--primary-text)] flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.cta.href}
                  className={`w-full py-2.5 sm:py-3 font-mono text-xs sm:text-sm font-bold transition-colors uppercase whitespace-nowrap mt-auto text-center block ${
                    plan.highlighted
                      ? "bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)]"
                      : "border border-[var(--code-border)] hover:bg-[var(--foreground)] hover:text-[var(--background)]"
                  }`}
                >
                  {plan.cta.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-12 sm:py-16 lg:py-24 border-b border-[var(--code-border)] scroll-mt-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <span className="font-mono text-[10px] sm:text-xs text-[var(--foreground)]/50 uppercase mb-3 block">[ FAQ ]</span>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-mono uppercase tracking-tight">Common questions</h2>
          </div>
          <div className="border-t border-[var(--code-border)]">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group border-b border-[var(--code-border)]">
                <summary className="flex items-center justify-between gap-4 py-4 sm:py-5 cursor-pointer list-none font-medium text-sm sm:text-base hover:text-[var(--primary-text)] [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-sm text-[var(--foreground)]/70 leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 sm:px-10 lg:px-16 py-12 sm:py-16 bg-[var(--code-bg)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Your next pull request, reviewed in a minute.</h2>
          <p className="text-sm sm:text-base text-[var(--foreground)]/70">Connect a repository and get your first review free.</p>
        </div>
        <a href="/login" className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-4 bg-[var(--primary)] text-white font-mono text-xs sm:text-sm font-bold tracking-wide hover:bg-[var(--primary-hover)] transition-colors whitespace-nowrap">
          <Github className="w-4 h-4 mr-2 sm:mr-3" />
          Connect GitHub
        </a>
      </section>
    </div>
  );
}
