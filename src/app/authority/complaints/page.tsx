"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShieldAlert } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface AuthorityComplaint {
  id: string;
  tracking_id: string | null;
  title: string | null;
  description: string;
  language_code: string;
  locality: string;
  status: string;
  is_emergency: boolean;
  requires_review: boolean;
  semantic_status: string;
  recommended_department_id: string | null;
  matched_incident_id: string | null;
  is_demo: boolean;
  created_at: string;
}

interface InboxGroupItem extends AuthorityComplaint {
  consolidatedCount: number;
  languages: string[];
}

interface DepartmentItem {
  id: string;
  name: string;
}

export default function AuthorityComplaintsPage() {
  const [complaints, setComplaints] = useState<AuthorityComplaint[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [search, setSearch] = useState("");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [deptFilter, setDeptFilter] = useState("all");
  const [showAllIndividual, setShowAllIndividual] = useState(false);

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const [cRes, dRes] = await Promise.all([
        supabase
          .from("complaints")
          .select(
            "id, tracking_id, title, description, language_code, locality, status, is_emergency, requires_review, semantic_status, recommended_department_id, matched_incident_id, is_demo, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(100),
        supabase.from("departments").select("id, name").order("name"),
      ]);

      setComplaints((cRes.data as AuthorityComplaint[]) ?? []);
      setDepartments((dRes.data as DepartmentItem[]) ?? []);
    };
    load();
  }, []);

  const deptMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const d of departments) m[d.id] = d.name;
    return m;
  }, [departments]);

  const filtered = useMemo<InboxGroupItem[]>(() => {
    const q = search.trim().toLowerCase();
    const matching = complaints.filter((c) => {
      if (reviewOnly && !c.requires_review) return false;
      if (deptFilter !== "all" && c.recommended_department_id !== deptFilter)
        return false;
      if (q) {
        const hay = `${c.tracking_id ?? ""} ${c.description} ${c.locality}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (showAllIndividual) {
      return matching.map((c) => ({
        ...c,
        consolidatedCount: 1,
        languages: [c.language_code.toUpperCase()],
      }));
    }

    const grouped = new Map<string, InboxGroupItem>();
    for (const c of matching) {
      const key = c.matched_incident_id ?? c.id;
      const existing = grouped.get(key);
      const lang = c.language_code.toUpperCase();
      if (!existing) {
        grouped.set(key, {
          ...c,
          consolidatedCount: 1,
          languages: [lang],
        });
      } else {
        existing.consolidatedCount += 1;
        if (!existing.languages.includes(lang)) existing.languages.push(lang);
        existing.is_emergency = existing.is_emergency || c.is_emergency;
        existing.requires_review = existing.requires_review || c.requires_review;
      }
    }
    return Array.from(grouped.values());
  }, [complaints, search, reviewOnly, deptFilter, showAllIndividual]);

  return (
    <DashboardShell role="authority" title="Complaint Inbox" breadcrumb="Complaints">
      <div className="space-y-5">
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tracking ID, description, or locality..."
                className="pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="all">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>

              <Button
                type="button"
                size="sm"
                variant={reviewOnly ? "primary" : "outline"}
                onClick={() => setReviewOnly((r) => !r)}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Review Required Only</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant={showAllIndividual ? "primary" : "outline"}
                onClick={() => setShowAllIndividual((v) => !v)}
              >
                <span>
                  {showAllIndividual
                    ? "Consolidated View"
                    : "Show Individual Reports"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No complaints match the current inbox filters.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((c) => (
              <Card key={c.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#2563EB]">
                        {c.tracking_id || c.id.slice(0, 8)}
                      </span>
                      {c.languages.map((lang) => (
                        <Badge key={lang} variant="default">
                          {lang}
                        </Badge>
                      ))}
                      {c.consolidatedCount > 1 && (
                        <Badge variant="primary">
                          Consolidated ({c.consolidatedCount} reports)
                        </Badge>
                      )}
                      {c.is_demo && <Badge variant="demo">Demo</Badge>}
                      {c.is_emergency && (
                        <Badge variant="saffron">Reported Urgency</Badge>
                      )}
                      {c.requires_review && (
                        <Badge variant="demo">Needs Review</Badge>
                      )}
                    </div>
                    <Badge variant={getStatusBadgeVariant(c.status)}>
                      {STATUS_LABELS[c.status] || c.status}
                    </Badge>
                  </div>

                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#1E324D] text-xs text-[#64748B]">
                    <span>
                      {c.locality} • Recommended:{" "}
                      <strong className="text-[#0B1F3A] dark:text-slate-200">
                        {(c.recommended_department_id &&
                          deptMap[c.recommended_department_id]) ||
                          "Unassigned"}
                      </strong>{" "}
                      • {formatShortDate(c.created_at)}
                    </span>
                    <Link href="/authority/incidents">
                      <Button variant="outline" size="sm">
                        Manage in Incidents
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
