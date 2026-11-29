import type { Metadata } from "next";
import Link from "next/link";
import { ContentSection, PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Terms of Service | Revio",
  description: "The terms for using Revio's code review service.",
};

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms of Service"
      meta="Last updated: November 29, 2026"
      intro="By signing in to Revio or using its API, you agree to these terms. They are written to be short and readable."
    >
      <ContentSection title="1. The service">
        <p>Revio reviews code in GitHub repositories you connect, answers questions about that code, and offers the same reviews to MCP clients such as Claude Code through personal API keys.</p>
      </ContentSection>

      <ContentSection title="2. Your account and access">
        <ul>
          <li>You sign in with GitHub and may connect only repositories you are allowed to share with Revio.</li>
          <li>Keep your API keys secret. You are responsible for activity made with your keys; revoke a key in Settings if it is exposed.</li>
          <li>You can remove Revio&apos;s access at any time from your GitHub settings.</li>
        </ul>
      </ContentSection>

      <ContentSection title="3. Plans and limits">
        <p>Each plan (Starter, Pro or Team) has the limits listed on the <Link href="/#pricing">pricing section</Link>, including connected repositories, reviews and chat messages per month. Reviews requested from Claude Code count toward the same review limit. Limits and prices may change; we will announce changes before they apply.</p>
      </ContentSection>

      <ContentSection title="4. Acceptable use">
        <ul>
          <li>Do not use Revio to attack, overload or probe the service or other people&apos;s systems.</li>
          <li>Do not try to get around plan limits, share accounts or resell access.</li>
          <li>Do not upload content you have no right to share.</li>
        </ul>
      </ContentSection>

      <ContentSection title="5. AI-generated reviews">
        <p>Reviews, verdicts, confidence scores and chat answers are produced by AI and can be wrong or incomplete. They are suggestions to help human reviewers, not a guarantee that code is correct or secure. You remain responsible for what you merge and ship.</p>
      </ContentSection>

      <ContentSection title="6. Ownership">
        <p>Your code stays yours. You give Revio permission to process it only to provide the service, as described in the <Link href="/privacy">Privacy Policy</Link>. Revio&apos;s software, design and content remain ours.</p>
      </ContentSection>

      <ContentSection title="7. Ending your use">
        <p>You can stop using Revio at any time by disconnecting your repositories and revoking access. We may suspend accounts that break these terms.</p>
      </ContentSection>

      <ContentSection title="8. Liability">
        <p>Revio is provided &quot;as is&quot;, without warranties. To the extent the law allows, we are not liable for indirect or consequential damages arising from use of the service or its reviews.</p>
      </ContentSection>

      <ContentSection title="9. Changes">
        <p>We may update these terms. The date above shows the latest version, and significant changes will be noted in the changelog.</p>
      </ContentSection>
    </PageShell>
  );
}
