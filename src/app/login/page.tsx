import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Github, AlertCircle, ArrowLeft } from "lucide-react";
import { getSession } from "@/lib/session";

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  // Redirect if already logged in
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const error = params.error ? readableError(params.error) : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[var(--background)] relative overflow-hidden">
      {/* Background grid (same pattern as the marketing site) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.06]"
        style={{
          backgroundImage: "linear-gradient(to right, #808080 1px, transparent 1px), linear-gradient(to bottom, #808080 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(circle at center, black, transparent 80%)",
        }}
      />

      <div className="w-full max-w-md relative z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[var(--foreground)]/60 hover:text-[var(--foreground)] mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-mono text-xs tracking-wider uppercase">Back to home</span>
        </Link>

        <div className="bg-[var(--background)] border border-[var(--code-border)] rounded-xl shadow-lg shadow-black/5 dark:shadow-none p-8 md:p-10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 bg-[var(--code-bg)] border border-[var(--code-border)] rounded-lg flex items-center justify-center mb-6">
              <Image src="/logo.svg" alt="" width={28} height={28} className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] mb-2">Sign in to Revio</h1>
            <p className="text-sm text-[var(--foreground)]/60">
              AI code review for your GitHub repositories
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-6 p-4 bg-[var(--error-subtle)] border border-red-200 dark:border-red-900/50 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-medium text-red-800 dark:text-red-300">Sign-in failed</h2>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  {error}
                </p>
              </div>
            </div>
          )}

          <a
            href="/api/auth/github"
            className="w-full flex items-center justify-center gap-3 px-6 py-3.5 bg-[var(--foreground)] text-[var(--background)] hover:bg-[var(--primary)] hover:text-white rounded-lg transition-colors font-medium"
          >
            <Github className="w-5 h-5" />
            <span>Continue with GitHub</span>
          </a>

          <ul className="mt-6 space-y-2 text-xs text-[var(--foreground)]/65">
            <li>· Revio reads only the repositories you install it on.</li>
            <li>· Access tokens are encrypted; you can revoke access from GitHub anytime.</li>
          </ul>

          <p className="mt-6 pt-6 border-t border-[var(--code-border)] text-xs text-center text-[var(--foreground)]/55 leading-relaxed">
            By continuing, you agree to the{" "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-[var(--primary-text)]">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--primary-text)]">Privacy Policy</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

/** Turn an OAuth error code from the URL into a sentence; never throws on malformed input */
function readableError(code: string): string {
  let text = code;
  try {
    text = decodeURIComponent(code);
  } catch {
    // keep the raw value
  }
  const known: Record<string, string> = {
    access_denied: "GitHub access was not granted.",
    invalid_state: "The sign-in link expired.",
    missing_params: "GitHub did not return the sign-in details.",
    token_exchange_failed: "GitHub sign-in could not be completed.",
    user_fetch_failed: "Your GitHub profile could not be loaded.",
    github_token_missing: "GitHub did not return an access token.",
    callback_failed: "Something went wrong while signing in.",
    install_not_detected: "The Revio GitHub app installation was not detected.",
    install_session_missing: "Your session expired during the app installation.",
    install_sync_failed: "The Revio GitHub app installation could not be saved.",
  };
  const message = known[text] ?? `${text.replace(/_/g, " ")}.`;
  return `${message} Please try again.`;
}
