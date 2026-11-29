import Link from "next/link";
import Image from "next/image";
import { Github } from "lucide-react";

const COLUMNS = [
    {
        title: "Product",
        links: [
            { href: "/#features", label: "Features" },
            { href: "/#pricing", label: "Pricing" },
            { href: "/integrations", label: "Integrations" },
            { href: "/demo", label: "Live demo" },
            { href: "/changelog", label: "Changelog" },
        ],
    },
    {
        title: "Resources",
        links: [
            { href: "/docs", label: "Documentation" },
            { href: "/docs#mcp", label: "Claude Code (MCP)" },
            { href: "/about", label: "About" },
            { href: "https://github.com/mayurbijarniya/Revio", label: "GitHub", external: true },
        ],
    },
    {
        title: "Legal",
        links: [
            { href: "/privacy", label: "Privacy" },
            { href: "/terms", label: "Terms" },
            { href: "/security", label: "Security" },
        ],
    },
];

export function Footer() {
    return (
        <footer className="py-10 sm:py-12 px-4 sm:px-6 bg-[var(--code-bg)] border-t border-[var(--code-border)]">
            <div className="w-full max-w-[1920px] mx-auto">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10 sm:mb-12">
                    <div className="col-span-2 md:col-span-1">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="relative w-6 h-6">
                                <Image src="/logo.svg" alt="" fill className="object-contain" />
                            </div>
                            <span className="font-bold tracking-tight">Revio</span>
                        </div>
                        <p className="text-xs sm:text-sm text-[var(--foreground)]/60 leading-relaxed max-w-xs">
                            AI code review that understands your whole codebase, on GitHub and in Claude Code.
                        </p>
                    </div>
                    {COLUMNS.map((column) => (
                        <div key={column.title}>
                            <h4 className="font-mono text-[10px] sm:text-xs font-medium uppercase tracking-wider text-[var(--foreground)]/50 mb-3 sm:mb-4">
                                {column.title}
                            </h4>
                            <ul className="space-y-2 text-xs sm:text-sm text-[var(--foreground)]/70">
                                {column.links.map((link) => (
                                    <li key={link.href}>
                                        {"external" in link && link.external ? (
                                            <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--primary-text)] transition-colors">
                                                {link.label}
                                            </a>
                                        ) : (
                                            <Link href={link.href} className="hover:text-[var(--primary-text)] transition-colors">
                                                {link.label}
                                            </Link>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="border-t border-[var(--code-border)] pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center gap-3">
                    <p className="text-[10px] sm:text-xs text-[var(--foreground)]/50 font-mono text-center md:text-left">
                        © {new Date().getFullYear()} Revio. All rights reserved.
                    </p>
                    <a
                        href="https://github.com/mayurbijarniya/Revio"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Revio on GitHub"
                        className="opacity-50 hover:opacity-100 transition-opacity"
                    >
                        <Github className="w-5 h-5" />
                    </a>
                </div>
            </div>
        </footer>
    );
}
