"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, TrendingUp } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { detectEmergingTrends } from "@/lib/intelligence/trend-analysis";

interface IncidentStatRow {
  locality: string;
  primary_department_id: string | null;
  created_at: string;
}

interface DeptRow {
  id: string;
  name: string;
}

export default function AuthorityAlertsPage() {
  const [rows, setRows] = useState<IncidentStatRow[]>([]);
  const [departments, setDepartments] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const [incRes, deptRes] = await Promise.all([
        supabase
          .from("incidents")
          .select("locality, primary_department_id, created_at")
          .limit(200),
        supabase.from("departments").select("id, name"),
      ]);
      setRows((incRes.data as IncidentStatRow[]) ?? []);
      const map: Record<string, string> = {};
      for (const d of (deptRes.data as DeptRow[]) ?? []) map[d.id] = d.name;
      setDepartments(map);
    };
    load();
  }, []);

  const alerts = useMemo(() => {
    const cutoff = Date.now() - 48 * 3_600_000;
    const grouped = new Map<string, { locality: string; department: string; recent: number; baseline: number }>();
    for (const r of rows) {
      const dept = (r.primary_department_id && departments[r.primary_department_id]) || "General";
      const key = `${r.locality}::${dept}`;
      const entry = grouped.get(key) ?? { locality: r.locality, department: dept, recent: 0, baseline: 1 };
      if (new Date(r.created_at).getTime() >= cutoff) entry.recent++;
      else entry.baseline++;
      grouped.set(key, entry);
    }

    return detectEmergingTrends(
      Array.from(grouped.values()).map((g) => ({
        locality: g.locality,
        department: g.department,
        windowHours: 48,
        observedCount: g.recent,
        baselineCount: g.baseline,
      }))
    );
  }, [rows, departments]);

  return (
    <DashboardShell role="authority" title="Emerging Issue Alerts" breadcrumb="Alerts">
      <div className="space-y-5">
        {alerts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center space-y-2">
              <Bell className="mx-auto h-6 w-6 text-[#0D9488]" />
              <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                No statistical spikes detected
              </p>
              <p className="text-xs text-[#64748B]">
                Emerging alerts are flagged when 48-hour locality incident frequencies exceed historical baselines by 2x or more.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {alerts.map((a) => (
              <Card key={`${a.locality}-${a.department}`}>
                <CardContent className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-[#F59E0B]" />
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                        {a.locality} — {a.department}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {a.observedCount} incidents in last {a.windowHours}h (baseline: {a.baselineCount})
                      </p>
                    </div>
                  </div>
                  <Badge variant="saffron">Authority Review</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
