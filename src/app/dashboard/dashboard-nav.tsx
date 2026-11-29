"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderGit2,
  MessageSquare,
  GitPullRequest,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  CreditCard,
  Building2,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeSwitcher } from "@/components/ui/shadcn-io/theme-switcher";


interface NavUser {
  username: string;
  avatarUrl: string | null;
  plan: string;
}

interface DashboardNavProps {
  user: NavUser;
}

const navItems = [
  {
    href: "/dashboard/repos",
    label: "Repositories",
    icon: FolderGit2,
  },
  {
    href: "/dashboard/orgs",
    label: "Organizations",
    icon: Building2,
  },
  {
    href: "/dashboard/chat",
    label: "Chat",
    icon: MessageSquare,
  },
  {
    href: "/dashboard/reviews",
    label: "PR Reviews",
    icon: GitPullRequest,
  },
  {
    href: "/dashboard/analytics",
    label: "Analytics",
    icon: BarChart3,
  },
  {
    href: "/dashboard/billing",
    label: "Billing",
    icon: CreditCard,
  },
];

export function DashboardNav({ user }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Close menus on Escape and whenever the route changes
  useEffect(() => {
    if (!mobileMenuOpen && !userMenuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen, userMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  const planLabel = user.plan.toUpperCase();
  const planBadgeClass = cn("team-badge", user.plan !== "free" && "pro");

  function isActivePath(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="dashboard-nav relative z-[110]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[auto_1fr_auto] h-16 items-center gap-4">
          {/* Left: Logo */}
          <div className="flex items-center">
            <Link href="/dashboard" className="nav-logo">
              <Image src="/logo.svg" alt="Revio" width={28} height={28} className="nav-logo-icon" />
              <span className="nav-logo-text">Revio</span>
            </Link>
          </div>

          {/* Center: Navigation */}
          <div className="hidden sm:flex justify-center items-center space-x-1">
            {navItems.map((item) => {
              const isActive = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-label={item.label}
                  title={item.label}
                  aria-current={isActive ? "page" : undefined}
                  className={cn("nav-item", isActive && "active")}
                >
                  <item.icon className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden xl:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right: User menu */}
          <div className="flex items-center justify-end gap-2 lg:gap-4">
            <ThemeSwitcher />
            {/* Plan badge */}
            <span className={cn("hidden xl:inline-flex", planBadgeClass)}>{planLabel}</span>

            {/* User dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setMobileMenuOpen(false);
                }}
                aria-label={`Account menu for ${user.username}`}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                aria-controls="dashboard-user-menu"
                className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt=""
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  </div>
                )}
                <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400 hidden sm:block" aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    aria-hidden="true"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div
                    id="dashboard-user-menu"
                    role="menu"
                    aria-label="Account"
                    className="absolute right-0 top-full origin-top-right mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20"
                  >
                    <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.username}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.plan} plan</p>
                    </div>
                    <div className="py-1">
                      <Link
                        href="/dashboard/billing"
                        role="menuitem"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <CreditCard className="w-4 h-4" aria-hidden="true" />
                        Billing
                      </Link>
                      <Link
                        href="/dashboard/settings"
                        role="menuitem"
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4" aria-hidden="true" />
                        Settings
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <LogOut className="w-4 h-4" aria-hidden="true" />
                        Sign out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setUserMenuOpen(false);
              }}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="dashboard-mobile-menu"
              className="sm:hidden p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div id="dashboard-mobile-menu" className="sm:hidden border-t border-gray-200 dark:border-gray-700">
          <div className="px-2 py-3 space-y-1">
            {navItems.map((item) => {
              const isActive = isActivePath(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn("nav-item flex w-full text-base", isActive && "active")}
                >
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
              Signed in as <span className="font-medium text-gray-900 dark:text-white">{user.username}</span>
            </span>
            <span className={planBadgeClass}>{planLabel}</span>
          </div>
        </div>
      )}
    </nav>
  );
}
