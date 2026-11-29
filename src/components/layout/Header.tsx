"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Github, Menu, X } from "lucide-react";
import { ThemeSwitcher } from "@/components/ui/shadcn-io/theme-switcher";

interface HeaderProps {
    user?: {
        githubUsername?: string | null;
        image?: string | null;
    } | null;
}

const NAV_LINKS = [
    { href: "/#features", label: "Features" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#pricing", label: "Pricing" },
    { href: "/docs", label: "Docs" },
    { href: "/changelog", label: "Changelog" },
];

export function Header({ user }: HeaderProps) {
    const isAuthenticated = !!user;
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);

    // Close the mobile menu after navigating, and on Escape
    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [menuOpen]);

    const ctaClass =
        "flex items-center gap-2 text-xs sm:text-sm font-bold font-mono bg-[var(--foreground)] text-[var(--background)] px-3 sm:px-4 py-2 hover:bg-[var(--primary)] hover:text-white transition-colors whitespace-nowrap";

    return (
        <header className="sticky top-0 z-50 bg-[var(--background)]/90 backdrop-blur-sm border-b border-[var(--code-border)]">
            <div className="flex items-stretch h-16 w-full max-w-[1920px] mx-auto border-x border-[var(--code-border)]">
                <div className="flex items-center px-4 sm:px-6 md:border-r border-[var(--code-border)] shrink-0">
                    <Link href="/" className="flex items-center gap-2.5" aria-label="Revio home">
                        <div className="relative w-8 h-8">
                            <Image src="/logo.svg" alt="" fill className="object-contain" />
                        </div>
                        <span className="text-lg font-bold tracking-tight">Revio</span>
                    </Link>
                </div>

                <nav aria-label="Main" className="hidden md:flex flex-1 items-center gap-6 lg:gap-8 px-6">
                    {NAV_LINKS.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="text-xs font-mono font-medium text-[var(--foreground)]/60 hover:text-[var(--primary-text)] transition-colors uppercase tracking-wider"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex flex-1 md:flex-none items-center justify-end gap-2 sm:gap-3 px-4 sm:px-6 md:border-l border-[var(--code-border)]">
                    <ThemeSwitcher />
                    {isAuthenticated ? (
                        <Link href="/dashboard" className={ctaClass}>
                            Dashboard
                        </Link>
                    ) : (
                        <Link href="/login" className={ctaClass}>
                            <Github className="w-4 h-4" />
                            <span>Log in</span>
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-nav"
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        className="md:hidden p-2 -mr-2 text-[var(--foreground)]/70 hover:text-[var(--foreground)]"
                    >
                        {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {menuOpen && (
                <nav
                    id="mobile-nav"
                    aria-label="Mobile"
                    className="md:hidden border-t border-[var(--code-border)] bg-[var(--background)] animate-in fade-in slide-in-from-top-2 duration-200"
                >
                    <ul className="flex flex-col py-2">
                        {[...NAV_LINKS, { href: "/demo", label: "Live demo" }].map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="block px-5 py-3 font-mono text-sm uppercase tracking-wider text-[var(--foreground)]/80 hover:bg-[var(--code-bg)] hover:text-[var(--primary-text)]"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
        </header>
    );
}
