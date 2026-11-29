import type { Metadata } from "next";
import Link from "next/link";
import { Github, SquareTerminal, Plug } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
    title: "Integrations | Revio",
    description: "Where Revio works today: GitHub, Claude Code and other MCP clients.",
};

// Standard Brand SVGs (Colored)
const GitlabIcon = () => (
    <svg role="img" viewBox="0 0 24 24" className="w-8 h-8">
        <path fill="#FC6D26" d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z" />
        <path fill="#E24329" d="M2.24 9.68h19.52l-2.44 7.51L12 22.13 4.68 17.19l-2.44-7.51z" />
        <path fill="#FC6D26" d="M2.24 9.68h4.63l2.44-7.51L2.24 9.68zm14.89 0h4.63l-2.44-7.51-2.19 7.51z" />
    </svg>
);

const SlackIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="w-8 h-8">
        <path fill="#E01E5A" d="M53.841 161.32c0 14.832-11.987 26.82-26.819 26.82S.203 176.152.203 161.32c0-14.831 11.987-26.818 26.82-26.818H53.84zm13.41 0c0-14.831 11.987-26.818 26.819-26.818s26.819 11.987 26.819 26.819v67.047c0 14.832-11.987 26.82-26.82 26.82c-14.83 0-26.818-11.988-26.818-26.82z" />
        <path fill="#36C5F0" d="M94.07 53.638c-14.832 0-26.82-11.987-26.82-26.819S79.239 0 94.07 0s26.819 11.987 26.819 26.819v26.82zm0 13.613c14.832 0 26.819 11.987 26.819 26.819s-11.987 26.819-26.82 26.819H26.82C11.987 120.889 0 108.902 0 94.069c0-14.83 11.987-26.818 26.819-26.818z" />
        <path fill="#2EB67D" d="M201.55 94.07c0-14.832 11.987-26.82 26.818-26.82s26.82 11.988 26.82 26.82s-11.988 26.819-26.82 26.819H201.55zm-13.41 0c0 14.832-11.988 26.819-26.82 26.819c-14.831 0-26.818-11.987-26.818-26.82V26.82C134.502 11.987 146.489 0 161.32 0s26.819 11.987 26.819 26.819z" />
        <path fill="#ECB22E" d="M161.32 201.55c14.832 0 26.82 11.987 26.82 26.818s-11.988 26.82-26.82 26.82c-14.831 0-26.818-11.988-26.818-26.82V201.55zm0-13.41c-14.831 0-26.818-11.988-26.818-26.82c0-14.831 11.987-26.818 26.819-26.818h67.25c14.832 0 26.82 11.987 26.82 26.819s-11.988 26.819-26.82 26.819z" />
    </svg>
);



type Integration = {
    icon: React.ReactNode;
    name: string;
    status: "Available" | "Planned";
    desc: string;
    href?: string;
};

const INTEGRATIONS: Integration[] = [
    {
        icon: <Github className="w-8 h-8 text-[var(--foreground)]" />,
        name: "GitHub",
        status: "Available",
        desc: "Automatic reviews on every pull request, inline comments on the changed lines, and @revio-bot replies.",
        href: "/docs#github-connection",
    },
    {
        icon: <SquareTerminal className="w-8 h-8 text-teal-500" />,
        name: "Claude Code",
        status: "Available",
        desc: "Review local changes before you push, fix a PR's findings and check impact through Revio's hosted MCP server.",
        href: "/docs#mcp",
    },
    {
        icon: <Plug className="w-8 h-8 text-[var(--primary-text)]" />,
        name: "Other MCP clients",
        status: "Available",
        desc: "Any client that supports remote MCP servers with an Authorization header can connect with the same URL and API key.",
        href: "/docs#mcp",
    },
    {
        icon: <GitlabIcon />,
        name: "GitLab",
        status: "Planned",
        desc: "Merge request reviews. Revio is GitHub-first today.",
    },
    {
        icon: <SlackIcon />,
        name: "Slack",
        status: "Planned",
        desc: "Notifications when a review finishes or finds a critical issue.",
    },
];

function IntegrationCard({ integration }: { integration: Integration }) {
    const content = (
        <>
            <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-[var(--code-bg)] rounded-lg flex items-center justify-center border border-[var(--code-border)]">
                    {integration.icon}
                </div>
                <span
                    className={`font-mono text-[10px] font-bold uppercase px-2 py-1 border ${
                        integration.status === "Available"
                            ? "border-green-500/40 text-green-700 dark:text-green-400 bg-[var(--success-subtle)]"
                            : "border-[var(--code-border)] text-[var(--foreground)]/60"
                    }`}
                >
                    {integration.status}
                </span>
            </div>
            <h2 className="font-bold mb-2 text-lg">{integration.name}</h2>
            <p className="text-sm text-[var(--foreground)]/70 leading-relaxed">{integration.desc}</p>
        </>
    );
    const className = "block border border-[var(--code-border)] p-6 sm:p-8 bg-[var(--background)] transition-colors";
    return integration.href ? (
        <Link href={integration.href} className={`${className} hover:border-[var(--primary)]`}>
            {content}
        </Link>
    ) : (
        <div className={`${className} opacity-80`}>{content}</div>
    );
}

export default function IntegrationsPage() {
    return (
        <PageShell
            eyebrow="Integrations"
            title="Integrations"
            intro="Revio works where you review code: on GitHub pull requests, and in your terminal through Claude Code and other MCP clients."
        >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl">
                {INTEGRATIONS.map((integration) => (
                    <IntegrationCard key={integration.name} integration={integration} />
                ))}
            </div>
        </PageShell>
    );
}
