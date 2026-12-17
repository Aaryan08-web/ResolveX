"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, MapPin, Save } from "lucide-react";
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

interface IncidentRow {
  id: string;
  title: string;
  locality: string;
  status: string;
  priority_level: string;
  primary_department_id: string | null;
  report_count: number;
  unique_citizens: number;
  community_confirmations: number;
  created_at: string;
}

interface DepartmentRow {
  id: string;
  name: string;
}

export default function AuthorityIncidentsPage() {
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [departments, setDepartments] = useState<DepartmentRow[]>([]);
  const [edits, setEdits] = useState<
    Record<
      string,
      { status: string; departmentId: string; publicNote: string; internalNote: string }
    >
  >({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const [incRes, deptRes] = await Promise.all([
      supabase
        .from("incidents")
        .select(
          "id, title, locality, status, priority_level, primary_department_id, report_count, unique_citizens, community_confirmations, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("departments").select("id, name").order("name"),
    ]);

    const list = (incRes.data as IncidentRow[]) ?? [];
    setIncidents(list);
    setDepartments((deptRes.data as DepartmentRow[]) ?? []);

    const initialEdits: Record<
      string,
      { status: string; departmentId: string; publicNote: string; internalNote: string }
    > = {};
    for (const i of list) {
      initialEdits[i.id] = {
        status: i.status,
        departmentId: i.primary_department_id || "",
        publicNote: "",
        internalNote: "",
      };
    }
    setEdits(initialEdits);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveIncident = async (incidentId: string) => {
    setFeedback(null);
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const edit = edits[incidentId];
    if (!edit) return;

    const { error } = await supabase.rpc("authority_update_incident", {
      p_incident_id: incidentId,
      p_status: edit.status,
      p_department_id: edit.departmentId || null,
      p_priority_level: null,
      p_priority_score: null,
      p_public_note: edit.publicNote || null,
      p_internal_note: edit.internalNote || null,
    });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setFeedback("Incident updated and recorded in status history & audit log.");
    await load();
  };

  return (
    <DashboardShell role="authority" title="Incident Groups" breadcrumb="Incidents">
      <div className="space-y-5">
        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-[#059669]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedback}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-[#DC2626]">
            {errorMsg}
          </div>
        )}

        {incidents.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No incident groups available yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {incidents.map((inc) => {
              const edit = edits[inc.id];
              return (
                <Card key={inc.id}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-base text-[#0B1F3A] dark:text-white">
                          {inc.title}
                        </h3>
                        <p className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                          {inc.locality} • {inc.report_count} report(s) • {inc.unique_citizens} unique citizen(s) • {formatShortDate(inc.created_at)}
                        </p>
                      </div>
                      <Badge variant={getStatusBadgeVariant(inc.status)}>
                        {STATUS_LABELS[inc.status] || inc.status}
                      </Badge>
                    </div>

                    {edit && (
                      <div className="grid grid-cols-1 gap-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E324D] sm:grid-cols-2 lg:grid-cols-4">
                        <select
                          aria-label="Update status"
                          value={edit.status}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [inc.id]: { ...prev[inc.id], status: e.target.value },
                            }))
                          }
                          className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
                        >
                          <option value="open">Open</option>
                          <option value="under_review">Under Review</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        <select
                          aria-label="Assign department"
                          value={edit.departmentId}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [inc.id]: { ...prev[inc.id], departmentId: e.target.value },
                            }))
                          }
                          className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
                        >
                          <option value="">Unassigned</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>

                        <Input
                          value={edit.publicNote}
                          onChange={(e) =>
                            setEdits((prev) => ({
                              ...prev,
                              [inc.id]: { ...prev[inc.id], publicNote: e.target.value },
                            }))
                          }
                          placeholder="Citizen-facing status note..."
                          className="h-10 text-xs"
                        />

                        <div className="flex gap-2">
                          <Input
                            value={edit.internalNote}
                            onChange={(e) =>
                              setEdits((prev) => ({
                                ...prev,
                                [inc.id]: { ...prev[inc.id], internalNote: e.target.value },
                              }))
                            }
                            placeholder="Internal note (private)..."
                            className="h-10 text-xs"
                          />
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleSaveIncident(inc.id)}
                          >
                            <Save className="h-3.5 w-3.5" />
                            <span>Save</span>
                          </Button>
                        </div>
                      </div>
                    )}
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
