import type { Metadata } from "next";
import { InfoCard, PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Security | Revio",
  description: "How Revio protects your code, tokens and API keys, and what its security scanner checks.",
};

export default function SecurityPage() {
  return (
    <PageShell
      eyebrow="Security"
      title="Security"
      intro="Revio reviews your code for security problems, and is built to keep that code and your credentials safe."
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-5xl">
        <InfoCard label="Scanner" title="30 checks across 16 CWE types">
          <p>Every review runs a pattern scanner over the added lines and passes its findings to the AI, which confirms or rejects them:</p>
          <ul>
            <li>- Hardcoded secrets: AWS, GitHub, Stripe and Slack keys, private keys, passwords</li>
            <li>- SQL injection, XSS and command injection</li>
            <li>- Weak hashes, weak ciphers and insecure randomness</li>
            <li>- JWT, CSRF, CORS, debug and TLS misconfiguration</li>
          </ul>
        </InfoCard>

        <InfoCard label="Credentials" title="Encrypted tokens, hashed keys">
          <p>GitHub access tokens are encrypted at rest with AES-256-GCM. Personal API keys for Claude Code are 256-bit random values stored only as SHA-256 hashes; the full key is shown once, and you can revoke it instantly.</p>
        </InfoCard>

        <InfoCard label="Access" title="GitHub App permissions">
          <p>Revio uses a GitHub App, so it can read only the repositories you install it on. Sign-in is protected against CSRF, sessions use signed HttpOnly cookies, and you can remove access at any time from GitHub.</p>
        </InfoCard>

        <InfoCard label="Data" title="Only what reviews need">
          <p>Revio reads files through the GitHub API without cloning repositories. It keeps searchable code chunks, embeddings and a code graph so reviews have context; disconnecting a repository deletes them. Database tables are protected with row-level security.</p>
        </InfoCard>

        <InfoCard label="Webhooks" title="Verified events">
          <p>Every GitHub webhook is checked with an HMAC SHA-256 signature before Revio acts on it.</p>
        </InfoCard>

        <InfoCard label="Learning" title="Security findings are never muted">
          <p>Revio learns from your team&apos;s feedback to reduce noise, but security issues and critical bugs are never suppressed, whatever the feedback.</p>
        </InfoCard>
      </div>

      <div className="max-w-5xl mt-10 sm:mt-12 border-t border-[var(--code-border)] pt-8 sm:pt-10">
        <h2 className="text-xl sm:text-2xl font-bold mb-3">Your code is not used for training</h2>
        <p className="text-sm sm:text-base text-[var(--foreground)]/70 max-w-3xl leading-relaxed">
          Revio sends your code to AI providers only to write your reviews and answers, and does not use it to train models.
          See the Privacy Policy for the full list of providers.
        </p>
      </div>
    </PageShell>
  );
}
