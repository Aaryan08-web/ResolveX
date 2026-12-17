"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { computeTransparentPriority } from "@/lib/intelligence/priority-scoring";

interface PriorityIncident {
  id: string;
  title: string;
  locality: string;
  status: string;
  priority_level: string;
  priority_score: number;
  community_confirmations: number;
  created_at: string;
}

export default function AuthorityPriorityPage() {
  const [incidents, setIncidents] = useState<PriorityIncident[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("incidents")
      .select(
        "id, title, locality, status, priority_level, priority_score, community_confirmations, created_at"
      )
      .neq("status", "resolved")
      .order("priority_score", { ascending: false })
      .limit(40);
    setIncidents((data as PriorityIncident[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleOverride = async (
    id: string,
    level: "critical" | "high" | "medium" | "standard"
  ) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const score =
      level === "critical" ? 100 : level === "high" ? 75 : level === "medium" ? 50 : 20;
    const { error } = await supabase.rpc("authority_update_incident", {
      p_incident_id: id,
      p_status: "",
      p_department_id: null,
      p_priority_level: level,
      p_priority_score: score,
      p_public_note: null,
      p_internal_note: `Authorised priority override to ${level}.`,
    });
    if (!error) {
      setMsg(`Priority overridden to ${level}.`);
      await load();
    }
  };

  return (
    <DashboardShell role="authority" title="Priority Queue" breadcrumb="Priority">
      <div className="space-y-5">
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-[#059669]">
            {msg}
          </div>
        )}

        {incidents.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No unresolved incidents in the priority queue.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {incidents.map((inc) => {
              const hours = Math.max(
                1,
                Math.round(
                  (Date.now() - new Date(inc.created_at).getTime()) / 3_600_000
                )
              );
              const assessment = computeTransparentPriority({
                uniqueCitizenConfirmations: inc.community_confirmations,
                isSafetyOrEmergency: inc.priority_level === "critical",
                hoursUnresolved: hours,
                recurrenceCount: 0,
                recentComplaintGrowthRate: 0,
              });

              return (
                <Card key={inc.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                          {inc.title}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          {inc.locality} • Explainable factors:{" "}
                          {assessment.explanation.join(", ") || "Standard submission"}
                        </p>
                      </div>
                      <Badge variant={inc.priority_level === "critical" || inc.priority_level === "high" ? "saffron" : "default"}>
                        {inc.priority_level} (Score {inc.priority_score})
                      </Badge>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#1E324D]">
                      <span className="text-xs text-[#64748B] mr-1">
                        Authorised Override:
                      </span>
                      {(["critical", "high", "medium", "standard"] as const).map(
                        (lvl) => (
                          <Button
                            key={lvl}
                            size="sm"
                            variant={inc.priority_level === lvl ? "primary" : "outline"}
                            onClick={() => handleOverride(inc.id, lvl)}
                          >
                            {lvl}
                          </Button>
                        )
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
