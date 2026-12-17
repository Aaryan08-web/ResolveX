"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  MapPin,
  PlusCircle,
  Search,
  X,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface ComplaintItem {
  id: string;
  tracking_id: string | null;
  title: string | null;
  description: string;
  language_code: string;
  locality: string;
  status: string;
  recommended_department_id: string | null;
  matched_incident_id: string | null;
  is_demo: boolean;
  created_at: string;
}

interface DepartmentItem {
  id: string;
  name: string;
}

const PAGE_SIZE = 6;

export default function MyComplaintsPage() {
  const [loading, setLoading] = useState(true);
  const [complaints, setComplaints] = useState<ComplaintItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const load = async () => {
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

      const [cRes, dRes] = await Promise.all([
        supabase
          .from("complaints")
          .select(
            "id, tracking_id, title, description, language_code, locality, status, recommended_department_id, matched_incident_id, is_demo, created_at"
          )
          .eq("citizen_id", user.id)
          .order("created_at", { ascending: false }),
        supabase.from("departments").select("id, name").order("name"),
      ]);

      setComplaints((cRes.data as ComplaintItem[]) ?? []);
      setDepartments((dRes.data as DepartmentItem[]) ?? []);
      setLoading(false);
    };
    load();
  }, []);

  const deptMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of departments) map[d.id] = d.name;
    return map;
  }, [departments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = complaints.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (deptFilter !== "all" && c.recommended_department_id !== deptFilter)
        return false;
      if (q) {
        const hay = `${c.tracking_id ?? ""} ${c.title ?? ""} ${c.description} ${c.locality}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) =>
      sortOrder === "newest"
        ? b.created_at.localeCompare(a.created_at)
        : a.created_at.localeCompare(b.created_at)
    );
  }, [complaints, search, statusFilter, deptFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setDeptFilter("all");
    setSortOrder("newest");
    setPage(1);
  };

  return (
    <DashboardShell role="citizen" title="My Complaints" breadcrumb="Complaints">
      <div className="space-y-5">
        {/* Toolbar */}
        <Card>
          <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by tracking ID (RX-...) or description..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="grouped">Grouped</option>
                <option value="under_review">Under Review</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="disputed">Disputed</option>
              </select>

              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => {
                  setDeptFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort order"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <div className="inline-flex rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  aria-label="Table view"
                  className={`p-2 rounded-md cursor-pointer ${
                    viewMode === "table" ? "bg-[#2563EB] text-white" : "text-slate-500"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  aria-label="Card view"
                  className={`p-2 rounded-md cursor-pointer ${
                    viewMode === "cards" ? "bg-[#2563EB] text-white" : "text-slate-500"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>

              {(search || statusFilter !== "all" || deptFilter !== "all") && (
                <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : paged.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-3">
              <p className="text-base font-bold text-[#0B1F3A] dark:text-white">
                {complaints.length === 0
                  ? "You have not submitted any complaints yet"
                  : "No complaints match your current filters"}
              </p>
              <Link href="/report" className="inline-block">
                <Button variant="primary" size="sm">
                  <PlusCircle className="h-4 w-4" />
                  <span>Report an Issue</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : viewMode === "table" ? (
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#1E324D] text-xs text-[#64748B]">
                    <th className="p-4 font-semibold">Tracking ID</th>
                    <th className="p-4 font-semibold">Summary</th>
                    <th className="p-4 font-semibold">Department</th>
                    <th className="p-4 font-semibold">Locality</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E324D]">
                  {paged.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-[#15253C]/40">
                      <td className="p-4 font-mono text-xs font-semibold text-[#2563EB]">
                        <Link href={`/complaints/${c.id}`} className="hover:underline">
                          {c.tracking_id || c.id.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="p-4 max-w-[260px] font-medium text-[#0B1F3A] dark:text-white">
                        <Link href={`/complaints/${c.id}`} className="hover:underline block truncate">
                          {c.title || c.description}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge variant="default">{c.language_code.toUpperCase()}</Badge>
                          {c.status === "grouped" && (
                            <Badge variant="primary">Grouped with Existing Incident</Badge>
                          )}
                          {c.matched_incident_id && (
                            <span className="font-mono text-[10px] text-[#64748B]">
                              INC-{c.matched_incident_id.slice(0, 8).toUpperCase()}
                            </span>
                          )}
                          {c.is_demo && <Badge variant="demo">Demo</Badge>}
                        </div>
                      </td>
                      <td className="p-4 text-xs text-[#475569] dark:text-slate-300">
                        {(c.recommended_department_id &&
                          deptMap[c.recommended_department_id]) ||
                          "Pending Review"}
                      </td>
                      <td className="p-4 text-xs text-[#475569] dark:text-slate-300">
                        {c.locality}
                      </td>
                      <td className="p-4">
                        <Badge variant={getStatusBadgeVariant(c.status)}>
                          {STATUS_LABELS[c.status] || c.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-xs text-[#64748B] whitespace-nowrap">
                        {formatShortDate(c.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {paged.map((c) => (
              <Link key={c.id} href={`/complaints/${c.id}`}>
                <Card className="h-full hover:border-[#2563EB]/50 transition-colors">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#2563EB]">
                        {c.tracking_id || c.id.slice(0, 8)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {c.is_demo && <Badge variant="demo">Demo</Badge>}
                        <Badge variant={getStatusBadgeVariant(c.status)}>
                          {STATUS_LABELS[c.status] || c.status}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[#0B1F3A] dark:text-white line-clamp-2">
                      {c.title || c.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="default">{c.language_code.toUpperCase()}</Badge>
                      {c.status === "grouped" && (
                        <Badge variant="primary">Grouped with Existing Incident</Badge>
                      )}
                      {c.matched_incident_id && (
                        <span className="font-mono text-[10px] text-[#64748B]">
                          INC-{c.matched_incident_id.slice(0, 8).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#0D9488]" />
                      {c.locality}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {formatShortDate(c.created_at)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Page {page} of {totalPages} ({filtered.length} complaints)
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
