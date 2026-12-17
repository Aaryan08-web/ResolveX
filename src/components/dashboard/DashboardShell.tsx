"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  GitMerge,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Plus,
  PlusCircle,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import { ResolveXLogo, ResolveXIcon } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/shared/ThemeProvider";
import {
  LOCALE_LABELS,
  useLanguage,
  type Locale,
} from "@/components/shared/LanguageProvider";
import { cn } from "@/lib/utilities/cn";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  isAdminRole,
  resolveUserRole,
  type AppRole,
} from "@/lib/permissions/roles";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const CITIZEN_NAV_GROUPS: NavGroup[] = [
  {
    heading: "OVERVIEW",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    heading: "CIVIC SERVICES",
    items: [
      { label: "Report an Issue", href: "/report", icon: PlusCircle },
      { label: "My Complaints", href: "/complaints", icon: ClipboardList },
      { label: "Track Complaint", href: "/track", icon: Search },
    ],
  },
  {
    heading: "COMMUNITY",
    items: [
      { label: "Nearby Issues", href: "/nearby", icon: MapPin },
      { label: "Community Issues", href: "/community", icon: Users },
      { label: "Resolution History", href: "/resolutions", icon: CheckCircle2 },
    ],
  },
  {
    heading: "RESOURCES",
    items: [{ label: "Civic Knowledge", href: "/knowledge", icon: BookOpen }],
  },
  {
    heading: "ACCOUNT",
    items: [
      { label: "Notifications", href: "/notifications", icon: Bell },
      { label: "Profile", href: "/profile", icon: User },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const AUTHORITY_NAV_GROUPS: NavGroup[] = [
  {
    heading: "OPERATIONS",
    items: [
      { label: "Overview", href: "/authority/dashboard", icon: LayoutDashboard },
      { label: "Complaint Inbox", href: "/authority/complaints", icon: Inbox },
      { label: "Incident Groups", href: "/authority/incidents", icon: Layers },
      { label: "Priority Queue", href: "/authority/priority", icon: AlertTriangle },
      { label: "Geographic Map", href: "/authority/map", icon: MapPin },
      { label: "Resolution Memory", href: "/authority/resolutions", icon: History },
      { label: "Emerging Alerts", href: "/authority/alerts", icon: Bell },
      { label: "Cross-Department Coordination", href: "/authority/coordination", icon: GitMerge },
      { label: "Analytics & Reports", href: "/authority/analytics", icon: BarChart3 },
    ],
  },
];

interface DashboardShellProps {
  role: "citizen" | "authority";
  title: string;
  breadcrumb: string;
  children: ReactNode;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [firstName, setFirstName] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [locality, setLocality] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [resolvedAppRole, setResolvedAppRole] = useState<AppRole>(
    role === "authority" ? "authority" : "citizen"
  );

  const navGroups = role === "authority" ? AUTHORITY_NAV_GROUPS : CITIZEN_NAV_GROUPS;
  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date()),
    []
  );

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const loadUserContext = async () => {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return;

      setResolvedAppRole(resolveUserRole(user));
      setUserEmail(user.email ?? null);
      const avatar =
        user.user_metadata?.avatar_url || user.user_metadata?.picture || null;
      setAvatarUrl(typeof avatar === "string" ? avatar : null);

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, locality, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      const full = String(
        profile?.full_name || user.user_metadata?.full_name || ""
      ).trim();
      setFirstName(full ? full.split(/\s+/)[0] : "Citizen");
      setLocality(profile?.locality ? String(profile.locality) : null);
      if (profile?.avatar_url) {
        setAvatarUrl(String(profile.avatar_url));
      }

      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("read", false);
      setUnreadCount(count ?? 0);
    };

    loadUserContext();
  }, [pathname]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push(role === "authority" ? "/authority/login" : "/login");
    router.refresh();
  };

  const renderNavGroups = (isMobile = false) => (
    <div className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.heading}>
          {(!collapsed || isMobile) && (
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              {group.heading}
            </p>
          )}
          <div className="space-y-1">
            {group.items.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  item.href !== "/authority/dashboard" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-[#2563EB] text-white shadow-xs"
                      : "text-[#475569] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#15253C]"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {(!collapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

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
              <span>
                {role === "authority"
                  ? isAdminRole(resolvedAppRole)
                    ? "Government Admin"
                    : "Department Officer"
                  : "Citizen Portal"}
              </span>
            </Badge>
          )}
        </div>

        <nav className="flex-1 px-3 py-2 overflow-y-auto" aria-label="Dashboard navigation">
          {renderNavGroups(false)}
        </nav>

        <div className="border-t border-[#E2E8F0] dark:border-[#1E324D] p-3">
          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? "Sign Out" : undefined}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#DC2626] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-[#E2E8F0] dark:border-[#1E324D] bg-white/95 dark:bg-[#0B1626]/95 backdrop-blur-md px-4 py-2.5 sm:px-6">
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
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                <span>
                  {role === "authority" ? "Authority" : "Citizen"} / {breadcrumb}
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">{formattedDate}</span>
                {locality && (
                  <>
                    <span className="hidden md:inline">•</span>
                    <span className="hidden md:inline-flex items-center gap-1 text-[#0D9488] dark:text-teal-300">
                      <MapPin className="h-3 w-3" />
                      {locality}
                    </span>
                  </>
                )}
              </div>
              <h1 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white truncate">
                {pathname === "/dashboard" && firstName
                  ? `${getTimeGreeting()}, ${firstName}`
                  : title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {role === "citizen" && (
              <Link href="/report" className="hidden sm:block">
                <Button variant="primary" size="sm">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Report an Issue</span>
                </Button>
              </Link>
            )}

            <div className="hidden md:flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] px-2 py-1">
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

            {role === "citizen" && (
              <Link
                href="/notifications"
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] text-[#0B1F3A] dark:text-slate-200"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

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

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-label="Profile menu"
                aria-expanded={profileMenuOpen}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#E2E8F0] dark:border-[#1E324D] bg-[#0B1F3A] text-xs font-bold text-white cursor-pointer"
              >
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={firstName || "User avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{(firstName || "C").charAt(0).toUpperCase()}</span>
                )}
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-2 shadow-lg z-40">
                  {userEmail && (
                    <div className="px-3 py-2 border-b border-[#E2E8F0] dark:border-[#1E324D] mb-1">
                      <p className="text-xs font-semibold text-[#0B1F3A] dark:text-white truncate">
                        {firstName || "Citizen"}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                        {userEmail}
                      </p>
                    </div>
                  )}
                  {role === "citizen" && <>
                  <Link
                    href="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    <span>Settings</span>
                  </Link>
                  <Link href="/authority/login" className="block rounded-lg px-3 py-2 text-xs font-semibold text-blue-600 dark:text-blue-300">
                    Government admin sign in
                  </Link>
                  </>}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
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
              <nav className="mt-4 flex-1 overflow-y-auto">
                {renderNavGroups(true)}
              </nav>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#DC2626]"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
