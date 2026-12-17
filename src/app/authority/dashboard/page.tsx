"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Layers,
  ShieldAlert,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  isAdminRole,
  resolveUserDepartmentId,
  resolveUserRole,
  type AppRole,
} from "@/lib/permissions/roles";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface IncidentRow {
  id: string;
  title: string;
  locality: string;
  status: string;
  priority_level: string;
  priority_score: number;
  report_count: number;
  primary_department_id: string | null;
  created_at: string;
}

interface DepartmentRow {
  id: string;
  name: string;
}

interface OfficerPerfRow {
  department_id: string;
  department_name: string;
  total_incidents: number;
  resolved_incidents: number;
  avg_resolution_hours: number | null;
}

export default function AuthorityDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [departments, setDepartments] = useState<Record<string, string>>({});
  const [appRole, setAppRole] = useState<AppRole>("authority");
  const [officerDeptId, setOfficerDeptId] = useState<string | null>(null);
  const [perfRows, setPerfRows] = useState<OfficerPerfRow[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const detectedRole = resolveUserRole(userData.user);
      const detectedDeptId = resolveUserDepartmentId(userData.user);
      setAppRole(detectedRole);
      setOfficerDeptId(detectedDeptId);

      const [incRes, compCountRes, revCountRes, deptRes] = await Promise.all([
        supabase
          .from("incidents")
          .select(
            "id, title, locality, status, priority_level, priority_score, report_count, primary_department_id, created_at"
          )
          .order("priority_score", { ascending: false })
          .limit(30),
        supabase.from("complaints").select("id", { count: "exact", head: true }),
        supabase
          .from("complaints")
          .select("id", { count: "exact", head: true })
          .eq("requires_review", true),
        supabase.from("departments").select("id, name"),
      ]);

      setIncidents((incRes.data as IncidentRow[]) ?? []);
      setTotalComplaints(compCountRes.count ?? 0);
      setReviewCount(revCountRes.count ?? 0);

      const dMap: Record<string, string> = {};
      for (const d of (deptRes.data as DepartmentRow[]) ?? []) dMap[d.id] = d.name;
      setDepartments(dMap);

      if (isAdminRole(detectedRole)) {
        const { data: perfData } = await supabase.rpc(
          "get_officer_performance_summary"
        );
        if (Array.isArray(perfData)) {
          setPerfRows(perfData as OfficerPerfRow[]);
        }
      }

      setLoading(false);
    };
    load();
  }, []);

  const stats = useMemo(() => {
    const activeIncidents = incidents.filter((i) =>
      ["open", "under_review", "in_progress"].includes(i.status)
    ).length;
    const resolved = incidents.filter((i) => i.status === "resolved").length;
    return { activeIncidents, resolved };
  }, [incidents]);

  const deptChartData = useMemo(() => {
    if (incidents.length === 0) return [];
    const counts = new Map<string, number>();
    for (const i of incidents) {
      const name =
        (i.primary_department_id && departments[i.primary_department_id]) ||
        "Unassigned";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name: name.length > 14 ? `${name.slice(0, 12)}…` : name,
      count,
    }));
  }, [incidents, departments]);

  return (
    <DashboardShell role="authority" title="Authority Overview" breadcrumb="Overview">
      <div className="space-y-6">
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {isAdminRole(appRole)
                ? "Government Administrator — City-Wide Oversight"
                : `Department Officer${
                    officerDeptId && departments[officerDeptId]
                      ? ` — ${departments[officerDeptId]}`
                      : ""
                  }`}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              {isAdminRole(appRole)
                ? "Full access to all departments, incident escalations, cross-department coordination, and officer performance."
                : "Scoped to your assigned department complaints and authorized cross-department assistance requests."}
            </p>
          </div>
          <Link href="/authority/coordination">
            <Button variant="outline" size="sm">
              Cross-Department Coordination
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Complaints", value: totalComplaints, icon: Inbox, accent: "text-[#2563EB] bg-blue-50 dark:bg-blue-950/50" },
            { label: "Active Incident Groups", value: stats.activeIncidents, icon: Layers, accent: "text-[#0D9488] bg-teal-50 dark:bg-teal-950/50" },
            { label: "Flagged for Review", value: reviewCount, icon: ShieldAlert, accent: "text-[#F59E0B] bg-amber-50 dark:bg-amber-950/50" },
            { label: "Resolved Incidents", value: stats.resolved, icon: CheckCircle2, accent: "text-[#059669] bg-emerald-50 dark:bg-emerald-950/50" },
          ].map((c) => (
            <Card key={c.label}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#475569] dark:text-slate-400">
                    {c.label}
                  </p>
                  {loading ? (
                    <Skeleton className="mt-2 h-8 w-14" />
                  ) : (
                    <p className="mt-1 text-2xl font-bold text-[#0B1F3A] dark:text-white">
                      {c.value}
                    </p>
                  )}
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.accent}`}>
                  <c.icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                <span>Priority Incident Queue</span>
              </CardTitle>
              <Link href="/authority/incidents">
                <Button variant="outline" size="sm">Manage Incidents</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-40 w-full" />
              ) : incidents.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  No incidents recorded in the database yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {incidents.slice(0, 6).map((inc) => (
                    <div
                      key={inc.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0B1F3A] dark:text-white truncate">
                          {inc.title}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {inc.locality} • {inc.report_count} report(s) • {formatShortDate(inc.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={inc.priority_level === "critical" || inc.priority_level === "high" ? "saffron" : "default"}>
                          {inc.priority_level}
                        </Badge>
                        <Badge variant={getStatusBadgeVariant(inc.status)}>
                          {STATUS_LABELS[inc.status] || inc.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Incidents by Department</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              {deptChartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                  No department distribution data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        {isAdminRole(appRole) && perfRows.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                Department &amp; Officer Performance Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#1E324D] text-[#64748B]">
                    <th className="py-2 pr-4 font-semibold">Department</th>
                    <th className="py-2 pr-4 font-semibold">Total Incidents</th>
                    <th className="py-2 pr-4 font-semibold">Resolved</th>
                    <th className="py-2 font-semibold">Avg Resolution (hrs)</th>
                  </tr>
                </thead>
                <tbody>
                  {perfRows.map((row) => (
                    <tr
                      key={row.department_id}
                      className="border-b border-[#E2E8F0]/60 dark:border-[#1E324D]/60"
                    >
                      <td className="py-2.5 pr-4 font-medium text-[#0B1F3A] dark:text-white">
                        {row.department_name}
                      </td>
                      <td className="py-2.5 pr-4">{row.total_incidents}</td>
                      <td className="py-2.5 pr-4">{row.resolved_incidents}</td>
                      <td className="py-2.5">
                        {row.avg_resolution_hours !== null
                          ? row.avg_resolution_hours
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
