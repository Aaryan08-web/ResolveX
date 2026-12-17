"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface IncidentStat {
  status: string;
}

interface ResolutionStat {
  verified_by_citizens: boolean;
  resolved_in_hours: number | null;
}

export default function AuthorityAnalyticsPage() {
  const [incidents, setIncidents] = useState<IncidentStat[]>([]);
  const [resolutions, setResolutions] = useState<ResolutionStat[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const [incRes, resRes] = await Promise.all([
        supabase.from("incidents").select("status"),
        supabase
          .from("resolutions")
          .select("verified_by_citizens, resolved_in_hours"),
      ]);
      setIncidents((incRes.data as IncidentStat[]) ?? []);
      setResolutions((resRes.data as ResolutionStat[]) ?? []);
    };
    load();
  }, []);

  const statusData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of incidents) {
      counts.set(i.status, (counts.get(i.status) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([status, count]) => ({
      status,
      count,
    }));
  }, [incidents]);

  const verifiedCount = resolutions.filter((r) => r.verified_by_citizens).length;

  return (
    <DashboardShell role="authority" title="Analytics and Reports" breadcrumb="Analytics">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle className="text-base">Incidents by Lifecycle Status</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                No incident analytics available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Verification Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Total Resolutions</span>
              <span className="font-bold text-[#0B1F3A] dark:text-white">
                {resolutions.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Citizen Verified</span>
              <span className="font-bold text-[#059669]">{verifiedCount}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
