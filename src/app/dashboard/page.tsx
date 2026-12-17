"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
  PlusCircle,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface ComplaintRow {
  id: string;
  tracking_id: string | null;
  title: string | null;
  description: string;
  locality: string;
  status: string;
  created_at: string;
  recommended_department_id: string | null;
}

interface IncidentRow {
  id: string;
  title: string;
  locality: string;
  status: string;
  community_confirmations: number;
  created_at: string;
}

interface NotificationRow {
  id: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

interface DepartmentRow {
  id: string;
  name: string;
}

export default function CitizenDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<ComplaintRow[]>([]);
  const [nearbyIncidents, setNearbyIncidents] = useState<IncidentRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [departments, setDepartments] = useState<Record<string, string>>({});
  const [joinedCount, setJoinedCount] = useState(0);
  const [pendingVerifications, setPendingVerifications] = useState(0);

  useEffect(() => {
    const loadDashboard = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const [
        complaintsRes,
        incidentsRes,
        notificationsRes,
        confirmationsRes,
        departmentsRes,
        resolutionsRes,
      ] = await Promise.all([
        supabase
          .from("complaints")
          .select(
            "id, tracking_id, title, description, locality, status, created_at, recommended_department_id"
          )
          .eq("citizen_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("incidents")
          .select(
            "id, title, locality, status, community_confirmations, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("notifications")
          .select("id, title, body, read, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("community_confirmations")
          .select("incident_id", { count: "exact", head: true })
          .eq("citizen_id", user.id),
        supabase.from("departments").select("id, name"),
        supabase
          .from("resolutions")
          .select("id", { count: "exact", head: true })
          .eq("verified_by_citizens", false),
      ]);

      setComplaints((complaintsRes.data as ComplaintRow[]) ?? []);
      setNearbyIncidents((incidentsRes.data as IncidentRow[]) ?? []);
      setNotifications((notificationsRes.data as NotificationRow[]) ?? []);
      setJoinedCount(confirmationsRes.count ?? 0);
      setPendingVerifications(resolutionsRes.count ?? 0);

      const deptMap: Record<string, string> = {};
      for (const d of (departmentsRes.data as DepartmentRow[]) ?? []) {
        deptMap[d.id] = d.name;
      }
      setDepartments(deptMap);
      setLoading(false);
    };

    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const total = complaints.length;
    const inReview = complaints.filter((c) =>
      ["submitted", "grouped", "under_review", "in_progress"].includes(c.status)
    ).length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;
    return { total, inReview, resolved, joined: joinedCount };
  }, [complaints, joinedCount]);

  const categoryChartData = useMemo(() => {
    if (complaints.length < 2) return [];
    const counts = new Map<string, number>();
    for (const c of complaints) {
      const dept =
        (c.recommended_department_id &&
          departments[c.recommended_department_id]) ||
        "Unassigned";
      counts.set(dept, (counts.get(dept) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name: name.length > 16 ? `${name.slice(0, 14)}…` : name,
      count,
    }));
  }, [complaints, departments]);

  return (
    <DashboardShell role="citizen" title="Citizen Dashboard" breadcrumb="Dashboard">
      <div className="space-y-6">
        {/* First-time Citizen Welcome Panel */}
        {!loading && stats.total === 0 && (
          <div className="rounded-2xl border border-[#2563EB]/25 bg-gradient-to-r from-[#0B1F3A] to-[#133463] p-6 text-white shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2 max-w-2xl">
                <Badge
                  variant="teal"
                  className="border-teal-400/30 bg-teal-500/15 text-teal-200"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Welcome to ResolveX</span>
                </Badge>
                <h2 className="text-xl sm:text-2xl font-bold">
                  Ready to report your first civic issue?
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed">
                  Describe public infrastructure issues in your preferred language, pin the location, and track transparent resolution updates.
                </p>
              </div>
              <Link href="/report" className="shrink-0">
                <Button
                  size="lg"
                  className="bg-white text-[#0B1F3A] hover:bg-slate-100"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Report Your First Issue</span>
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* 4 Statistic Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Total Complaints",
              value: stats.total,
              icon: ClipboardList,
              accent: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/50",
            },
            {
              label: "Under Review / In Progress",
              value: stats.inReview,
              icon: Clock,
              accent: "text-[#F59E0B] bg-amber-50 dark:bg-amber-950/50",
            },
            {
              label: "Resolved Complaints",
              value: stats.resolved,
              icon: CheckCircle2,
              accent: "text-[#059669] bg-emerald-50 dark:bg-emerald-950/50",
            },
            {
              label: "Community Issues Joined",
              value: stats.joined,
              icon: Users,
              accent: "text-[#0D9488] bg-teal-50 dark:bg-teal-950/50",
            },
          ].map((card) => (
            <Card key={card.label}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                    {card.label}
                  </p>
                  {loading ? (
                    <Skeleton className="mt-2 h-8 w-14" />
                  ) : (
                    <p className="mt-1 text-2xl font-bold text-[#0B1F3A] dark:text-white">
                      {card.value}
                    </p>
                  )}
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <card.icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recent Complaints Table */}
          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
              <div>
                <CardTitle>Recent Complaints</CardTitle>
                <CardDescription>
                  Your latest submitted civic reports and current status.
                </CardDescription>
              </div>
              <Link href="/complaints">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : complaints.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E2E8F0] dark:border-[#1E324D] p-8 text-center">
                  <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                    No complaints submitted yet
                  </p>
                  <p className="mt-1 text-xs text-[#475569] dark:text-slate-400">
                    When you submit a complaint, its tracking ID and status will appear here.
                  </p>
                  <Link href="/report" className="mt-4 inline-block">
                    <Button variant="primary" size="sm">
                      Report an Issue
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] dark:border-[#1E324D] text-xs text-[#64748B] dark:text-slate-400">
                        <th className="py-2.5 pr-4 font-semibold">Tracking ID</th>
                        <th className="py-2.5 pr-4 font-semibold">Issue</th>
                        <th className="py-2.5 pr-4 font-semibold">Locality</th>
                        <th className="py-2.5 pr-4 font-semibold">Status</th>
                        <th className="py-2.5 font-semibold">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E324D]">
                      {complaints.slice(0, 5).map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-[#15253C]/40">
                          <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#2563EB]">
                            <Link href={`/complaints/${c.id}`} className="hover:underline">
                              {c.tracking_id || c.id.slice(0, 8)}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 max-w-[220px] truncate font-medium text-[#0B1F3A] dark:text-white">
                            <Link href={`/complaints/${c.id}`} className="hover:underline">
                              {c.title || c.description}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#475569] dark:text-slate-300">
                            {c.locality}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={getStatusBadgeVariant(c.status)}>
                              {STATUS_LABELS[c.status] || c.status}
                            </Badge>
                          </td>
                          <td className="py-3 text-xs text-[#64748B] dark:text-slate-400 whitespace-nowrap">
                            {formatShortDate(c.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Column: Quick Actions & Notifications */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                <Link href="/report" className="block">
                  <Button variant="primary" className="w-full justify-between">
                    <span>Report an Issue</span>
                    <PlusCircle className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/track" className="block">
                  <Button variant="outline" className="w-full justify-between">
                    <span>Track by ID</span>
                    <Search className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/nearby" className="block">
                  <Button variant="outline" className="w-full justify-between">
                    <span>Explore Nearby Issues</span>
                    <MapPin className="h-4 w-4" />
                  </Button>
                </Link>
                {pendingVerifications > 0 && (
                  <Link href="/resolutions" className="block">
                    <Button variant="secondary" className="w-full justify-between">
                      <span>Pending Verifications ({pendingVerifications})</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Bell className="h-4 w-4 text-[#2563EB]" />
                  <span>Recent Notifications</span>
                </CardTitle>
                <Link href="/notifications" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  All
                </Link>
              </CardHeader>
              <CardContent>
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    No notifications yet. Updates appear when you submit or follow complaints.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {notifications.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-2.5 text-xs"
                      >
                        <p className="font-semibold text-[#0B1F3A] dark:text-white">
                          {n.title}
                        </p>
                        <p className="mt-0.5 text-[#475569] dark:text-slate-300">
                          {n.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Row: Nearby Issues & Category Chart */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className={categoryChartData.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base">Recent Community Incidents</CardTitle>
                <CardDescription>
                  Public-safe locality summaries you can confirm if affected.
                </CardDescription>
              </div>
              <Link href="/community">
                <Button variant="outline" size="sm">
                  Community Hub
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {nearbyIncidents.length === 0 ? (
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  No community incidents recorded in the database yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {nearbyIncidents.map((inc) => (
                    <div
                      key={inc.id}
                      className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white line-clamp-1">
                          {inc.title}
                        </p>
                        <Badge variant={getStatusBadgeVariant(inc.status)}>
                          {STATUS_LABELS[inc.status] || inc.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#0D9488]" />
                        {inc.locality}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-[#2563EB]">
                        {inc.community_confirmations} independent confirmation(s)
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {categoryChartData.length > 0 && (
            <Card className="lg:col-span-5">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Your Reports by Department</CardTitle>
              </CardHeader>
              <CardContent className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
