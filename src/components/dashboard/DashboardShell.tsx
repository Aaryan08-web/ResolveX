"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Menu,
  Moon,
  PlusCircle,
  Search,
  Settings,
  Shield,
  Sun,
  Users,
  X,
} from "lucide-react";
import { ResolveXLogo, ResolveXIcon } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/shared/ThemeProvider";
import {
  LOCALE_LABELS,
  useLanguage,
  type Locale,
} from "@/components/shared/LanguageProvider";
import { cn } from "@/lib/utilities/cn";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const CITIZEN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Report an Issue", href: "/report", icon: PlusCircle },
  { label: "My Complaints", href: "/complaints", icon: ClipboardList },
  { label: "Nearby Issues", href: "/nearby", icon: MapPin },
  { label: "Community Issues", href: "/community", icon: Users },
  { label: "Track Complaint", href: "/track", icon: Search },
  { label: "Resolution Verification", href: "/resolutions", icon: CheckCircle2 },
  { label: "Civic Knowledge", href: "/knowledge", icon: BookOpen },
  { label: "Notifications", href: "/notifications", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

const AUTHORITY_NAV: NavItem[] = [
  { label: "Overview", href: "/authority/dashboard", icon: LayoutDashboard },
  { label: "Complaint Inbox", href: "/authority/complaints", icon: Inbox },
  { label: "Incident Groups", href: "/authority/incidents", icon: Layers },
  { label: "Priority Queue", href: "/authority/priority", icon: AlertTriangle },
  { label: "Geographic Map", href: "/authority/map", icon: MapPin },
  { label: "Resolution Memory", href: "/authority/resolutions", icon: History },
  { label: "Emerging Alerts", href: "/authority/alerts", icon: Bell },
  { label: "Analytics & Reports", href: "/authority/analytics", icon: BarChart3 },
];

interface DashboardShellProps {
  role: "citizen" | "authority";
  title: string;
  breadcrumb: string;
  children: ReactNode;
}

export function DashboardShell({
  role,
  title,
  breadcrumb,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { locale, setLocale } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push(role === "authority" ? "/authority/login" : "/login");
    router.refresh();
  };

  const navItems = role === "authority" ? AUTHORITY_NAV : CITIZEN_NAV;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] dark:bg-[#07111F]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col border-r border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] transition-all duration-200",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#E2E8F0] dark:border-[#1E324D]">
          <Link href="/" className="flex items-center">
            {collapsed ? <ResolveXIcon size={32} /> : <ResolveXLogo size="sm" />}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#15253C] cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="px-3 pt-4 pb-2">
          {!collapsed && (
            <Badge
              variant={role === "authority" ? "saffron" : "primary"}
              className="w-full justify-center py-1"
            >
              <Shield className="h-3 w-3" />
              <span>{role === "authority" ? "Authority Portal" : "Citizen Portal"}</span>
            </Badge>
          )}
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#2563EB] text-white"
                    : "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#15253C]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E2E8F0] dark:border-[#1E324D] p-3 text-xs text-[#64748B] dark:text-slate-400">
          {!collapsed && (
            <Link href="/demo" className="block rounded-lg bg-[#F8FAFC] dark:bg-[#0F1D30] p-2.5 text-center font-medium text-[#2563EB] hover:underline">
              Open Illustrative Demo
            </Link>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] dark:border-[#1E324D] bg-white/90 dark:bg-[#0B1626]/90 backdrop-blur-md px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar menu"
              className="lg:hidden rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-2 text-[#0F172A] dark:text-white cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 truncate">
                {role === "authority" ? "Authority" : "Citizen"} / {breadcrumb}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {role === "authority" && (
              <select
                aria-label="Department filter"
                defaultValue="all"
                className="hidden sm:block h-9 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] px-2.5 text-xs font-medium text-[#0F172A] dark:text-slate-200"
              >
                <option value="all">All Departments (Phase 5)</option>
                <option value="water">Water Supply</option>
                <option value="roads">Roads & Infrastructure</option>
                <option value="sanitation">Sanitation & Waste</option>
              </select>
            )}

            <div className="hidden sm:flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] px-2 py-1">
              <Globe className="h-3.5 w-3.5 text-[#2563EB] mr-1.5" />
              <select
                aria-label="Select language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="bg-transparent text-xs font-medium text-[#0F172A] dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                {(["en", "hi", "mr"] as Locale[]).map((code) => (
                  <option key={code} value={code} className="dark:bg-[#0F1D30]">
                    {LOCALE_LABELS[code].native}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] cursor-pointer"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-[#0B1F3A]" />
              )}
            </button>

            {userEmail ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline-block max-w-[160px] truncate text-xs font-medium text-[#475569] dark:text-slate-300">
                  {userEmail}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                href={role === "authority" ? "/authority/login" : "/login"}
                className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
              >
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <div
              className="fixed inset-0 bg-[#0B1F3A]/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="fixed inset-y-0 left-0 w-64 bg-white dark:bg-[#0B1626] p-4 shadow-xl flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] dark:border-[#1E324D]">
                <ResolveXLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                  className="p-1.5 text-slate-400 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium",
                        active
                          ? "bg-[#2563EB] text-white"
                          : "text-[#475569] dark:text-slate-300"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
