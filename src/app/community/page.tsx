"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, ThumbsUp } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";
import { cn } from "@/lib/utilities/cn";

type CommunityTab =
  | "all"
  | "most_reported"
  | "recent"
  | "in_progress"
  | "resolved"
  | "joined";

interface IncidentItem {
  id: string;
  title: string;
  locality: string;
  status: string;
  report_count: number;
  community_confirmations: number;
  created_at: string;
}

export default function CommunityIssuesPage() {
  const [tab, setTab] = useState<CommunityTab>("all");
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: incData } = await supabase
        .from("incidents")
        .select(
          "id, title, locality, status, report_count, community_confirmations, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(60);

      setIncidents((incData as IncidentItem[]) ?? []);

      if (user) {
        const { data: conf } = await supabase
          .from("community_confirmations")
          .select("incident_id")
          .eq("citizen_id", user.id);
        setJoinedIds(
          new Set((conf ?? []).map((c: { incident_id: string }) => c.incident_id))
        );
      }
    };
    load();
  }, []);

  const handleConfirm = async (incidentId: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error } = await supabase.rpc("confirm_community_incident", {
      target_incident_id: incidentId,
    });
    if (!error && Array.isArray(data) && data[0]) {
      const res = data[0] as { confirmed: boolean; total_confirmations: number };
      setJoinedIds((prev) => new Set(prev).add(incidentId));
      setIncidents((prev) =>
        prev.map((i) =>
          i.id === incidentId
            ? { ...i, community_confirmations: res.total_confirmations }
            : i
        )
      );
    }
  };

  const displayed = useMemo(() => {
    let list = [...incidents];
    if (tab === "in_progress") {
      list = list.filter((i) =>
        ["under_review", "in_progress"].includes(i.status)
      );
    } else if (tab === "resolved") {
      list = list.filter((i) => i.status === "resolved");
    } else if (tab === "joined") {
      list = list.filter((i) => joinedIds.has(i.id));
    } else if (tab === "most_reported") {
      list.sort((a, b) => b.community_confirmations - a.community_confirmations);
    }
    return list;
  }, [incidents, tab, joinedIds]);

  const tabs: { key: CommunityTab; label: string }[] = [
    { key: "all", label: "All Issues" },
    { key: "most_reported", label: "Most Reported" },
    { key: "recent", label: "Recently Reported" },
    { key: "in_progress", label: "In Progress" },
    { key: "resolved", label: "Resolved" },
    { key: "joined", label: "Issues I Joined" },
  ];

  return (
    <DashboardShell role="citizen" title="Community Issues" breadcrumb="Community">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer",
                tab === t.key
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : "border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#475569] dark:text-slate-300"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {displayed.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No community incidents in this category yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayed.map((inc) => {
              const joined = joinedIds.has(inc.id);
              return (
                <Card key={inc.id}>
                  <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white">
                          {inc.title}
                        </h3>
                        <Badge variant={getStatusBadgeVariant(inc.status)}>
                          {STATUS_LABELS[inc.status] || inc.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                        {inc.locality}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Reported {formatShortDate(inc.created_at)} • {inc.report_count} report(s)
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] dark:border-[#1E324D]">
                      <span className="text-xs font-semibold text-[#2563EB]">
                        {inc.community_confirmations} confirmation(s)
                      </span>
                      <Button
                        size="sm"
                        variant={joined ? "secondary" : "outline"}
                        disabled={joined}
                        onClick={() => handleConfirm(inc.id)}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>{joined ? "Joined" : "Confirm"}</span>
                      </Button>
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
