import type { Metadata } from "next";
import Link from "next/link";
import { ContentSection, InfoCard, PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "About | Revio",
  description: "Why Revio exists and how it reviews code.",
};

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="About Revio"
      intro="Revio is an AI code reviewer that reads your whole codebase, not just the diff, so every pull request gets a review that understands what the change touches."
    >
      <ContentSection title="Why we built it">
        <p>Manual review is slow and inconsistent, and most AI reviewers only see the lines that changed. Revio indexes the repository, maps how its code connects, and uses that context to catch the bugs, security flaws and breaking changes a diff alone hides.</p>
      </ContentSection>

      <ContentSection title="How it works">
        <p>When you connect a repository, Revio builds two views of it: searchable embeddings of the code, and a code graph of functions, imports and calls across files. Every review combines the diff with both, adds a security scan and your team&apos;s rules, and ends in one verdict.</p>
      </ContentSection>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mb-10 sm:mb-12">
        <InfoCard label="Verdict" title="One clear answer">
          <p>Approve, comment or request changes, with a risk level and a 1–5 confidence score that agree everywhere.</p>
        </InfoCard>
        <InfoCard label="Impact" title="Blast radius">
          <p>The callers, dependent files and entry points of the code a PR changes, shown in every review.</p>
        </InfoCard>
        <InfoCard label="Claude Code" title="Review before you push">
          <p>A hosted MCP server brings the same review into Claude Code for local changes.</p>
        </InfoCard>
        <InfoCard label="Models" title="Your choice of AI">
          <p>Google Gemini or DeepSeek, with automatic fallback so a review never fails.</p>
        </InfoCard>
        <InfoCard label="Teams" title="Learns from you">
          <p>Feedback and fixed findings reduce noise over time, without ever hiding security issues.</p>
        </InfoCard>
        <InfoCard label="Quality" title="Measured on real bugs">
          <p>Review quality is evaluated offline on real bugs from the BugsInPy, BugsJS and Defects4J benchmarks.</p>
        </InfoCard>
      </div>

      <ContentSection title="Follow along">
        <p>See what changed in each release in the <Link href="/changelog">changelog</Link>, read the <Link href="/docs">documentation</Link>, or try the <Link href="/demo">live demo</Link>.</p>
      </ContentSection>
    </PageShell>
  );
}
