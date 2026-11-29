import type { Metadata } from "next";
import Link from "next/link";
import { ContentSection, PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy | Revio",
  description: "What data Revio collects, why, who processes it, and how to delete it.",
};

export default function PrivacyPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy Policy"
      meta="Last updated: November 29, 2026"
      intro="This page explains, in plain language, what Revio stores to review your code, who helps us process it, and how you can remove it."
    >
      <ContentSection title="1. What we collect">
        <ul>
          <li><strong>Your GitHub account:</strong> user ID, username, email (if public), avatar and an access token. Tokens are encrypted at rest with AES-256-GCM.</li>
          <li><strong>Repositories you connect:</strong> file paths, searchable chunks of your code with their embeddings, and a code graph of functions, imports and calls.</li>
          <li><strong>Reviews and chat:</strong> review results, your feedback on them, chat conversations and @revio-bot replies.</li>
          <li><strong>API keys:</strong> only a SHA-256 hash and a short visible prefix. The full key is shown once and never stored.</li>
          <li><strong>Usage:</strong> counts of reviews and messages, used to apply plan limits.</li>
        </ul>
      </ContentSection>

      <ContentSection title="2. How we use it">
        <p>Only to provide Revio: indexing your code, writing reviews, answering chat questions, enforcing plan limits and showing your dashboard. We do not sell your data and do not use your code to train AI models.</p>
      </ContentSection>

      <ContentSection title="3. Who processes it">
        <p>Revio relies on these providers, each receiving only what its part of the service needs:</p>
        <ul>
          <li><strong>GitHub:</strong> sign-in, repository access and posting reviews.</li>
          <li><strong>Google (Gemini):</strong> writing reviews and chat answers.</li>
          <li><strong>Subconscious (DeepSeek):</strong> writing reviews, only if you choose DeepSeek in Settings.</li>
          <li><strong>OpenAI:</strong> creating embeddings for code search.</li>
          <li><strong>Qdrant Cloud:</strong> storing code embeddings.</li>
          <li><strong>Supabase:</strong> the database for accounts, reviews and chats.</li>
          <li><strong>Upstash:</strong> background job queues.</li>
          <li><strong>Vercel:</strong> hosting the website and API.</li>
        </ul>
      </ContentSection>

      <ContentSection title="4. Cookies and local storage">
        <p>Revio sets one session cookie (HttpOnly, signed) to keep you signed in, and stores your light or dark theme choice in your browser. There are no advertising or analytics trackers.</p>
      </ContentSection>

      <ContentSection title="5. Keeping and deleting data">
        <p>Disconnecting a repository deletes its indexed files, code graph, reviews, chats and its embeddings collection. Revoking an API key disables it immediately. You can also remove Revio&apos;s access at any time from your GitHub settings.</p>
        <p>To delete your account and all remaining data, open an issue on <a href="https://github.com/mayurbijarniya/Revio/issues" target="_blank" rel="noopener noreferrer">Revio&apos;s GitHub repository</a> and we will take care of it.</p>
      </ContentSection>

      <ContentSection title="6. Security">
        <p>Data is sent over HTTPS, tokens are encrypted, API keys are hashed and database tables are protected with row-level security. See the <Link href="/security">Security page</Link> for details.</p>
      </ContentSection>

      <ContentSection title="7. Changes">
        <p>If this policy changes, we will update the date above and note significant changes in the changelog.</p>
      </ContentSection>
    </PageShell>
  );
}
