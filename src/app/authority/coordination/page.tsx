"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRightLeft,
  CheckCircle2,
  GitMerge,
  Plus,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { relatedDepartments } from "@/lib/intelligence/civic-matching";
import { CIVIC_DEPARTMENTS } from "@/lib/intelligence/department-routing";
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
  report_count: number;
  primary_department_id: string | null;
  created_at: string;
}

interface DepartmentRow {
  id: string;
  name: string;
}

interface LinkRow {
  id: string;
  incident_id: string;
  department_id: string;
  relationship_type: string;
  connected_incident_id: string | null;
  investigation_hint: string | null;
  coordination_status: string;
  created_at: string;
}

const COORDINATION_STATUS_LABELS: Record<string, string> = {
  requested: "Assistance Requested",
  acknowledged: "Acknowledged",
  in_progress: "Coordinating",
  resolved: "Completed",
};

export default function AuthorityCoordinationPage() {
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [departments, setDepartments] = useState<DepartmentRow[]>([]);
  const [links, setLinks] = useState<LinkRow[]>([]);
  const [activeIncidentId, setActiveIncidentId] = useState<string | null>(null);
  const [targetDeptId, setTargetDeptId] = useState<string>("");
  const [connectedIncidentId, setConnectedIncidentId] = useState<string>("");
  const [hint, setHint] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    const [incRes, deptRes, linkRes] = await Promise.all([
      supabase
        .from("incidents")
        .select(
          "id, title, locality, status, priority_level, report_count, primary_department_id, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(30),
      supabase.from("departments").select("id, name").order("name"),
      supabase
        .from("incident_department_links")
        .select(
          "id, incident_id, department_id, relationship_type, connected_incident_id, investigation_hint, coordination_status, created_at"
        )
        .order("created_at", { ascending: false }),
    ]);

    setIncidents((incRes.data as IncidentRow[]) ?? []);
    setDepartments((deptRes.data as DepartmentRow[]) ?? []);
    setLinks((linkRes.data as LinkRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const deptById = new Map(departments.map((d) => [d.id, d.name]));
  const incidentById = new Map(incidents.map((i) => [i.id, i]));

  const handleRequestAssistance = async (incidentId: string) => {
    if (!targetDeptId) {
      setFeedback({
        type: "error",
        text: "Please select a supporting department to request assistance.",
      });
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    setSubmitting(true);
    setFeedback(null);
    const { error } = await supabase.rpc("authority_request_cross_department", {
      p_incident_id: incidentId,
      p_target_department_id: targetDeptId,
      p_connected_incident_id: connectedIncidentId || null,
      p_hint: hint.trim() || null,
    });

    setSubmitting(false);
    if (error) {
      setFeedback({
        type: "error",
        text:
          error.message ||
          "Could not submit cross-department request. Ensure migration 0006 is applied and your account is authorized.",
      });
      return;
    }

    setFeedback({
      type: "success",
      text: "Cross-department assistance request recorded.",
    });
    setActiveIncidentId(null);
    setTargetDeptId("");
    setConnectedIncidentId("");
    setHint("");
    await loadData();
  };

  return (
    <DashboardShell
      role="authority"
      title="Cross-Department Coordination"
      breadcrumb="Coordination"
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-teal-50/70 dark:bg-teal-950/30 p-4 flex items-start gap-3">
          <GitMerge className="h-5 w-5 text-[#0D9488] shrink-0 mt-0.5" />
          <div className="text-xs text-[#0F172A] dark:text-slate-200 space-y-1">
            <p className="font-semibold">
              Infrastructure Connection &amp; Coordination Intelligence
            </p>
            <p className="text-[#475569] dark:text-slate-400">
              Suggested cross-department links indicate potential infrastructure
              overlap for field investigation (such as water leakage near road
              damage), not proven causation. Authorized officers can request
              supporting department assistance below.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl border p-3.5 text-xs flex items-center gap-2 ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : incidents.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No active incidents available for cross-department coordination.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {incidents.map((inc) => {
              const primaryName =
                (inc.primary_department_id &&
                  deptById.get(inc.primary_department_id)) ||
                "Unassigned";
              const incidentLinks = links.filter((l) => l.incident_id === inc.id);
              const matchedDept = CIVIC_DEPARTMENTS.find(
                (name) => name === primaryName
              );
              const suggestedLinks = matchedDept
                ? relatedDepartments(matchedDept)
                : [];
              const isOpen = activeIncidentId === inc.id;

              return (
                <Card key={inc.id}>
                  <CardHeader className="pb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <CardTitle className="text-base truncate">
                        {inc.title}
                      </CardTitle>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        {inc.locality} • {inc.report_count} report(s) •{" "}
                        {formatShortDate(inc.created_at)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">Primary: {primaryName}</Badge>
                      <Badge variant={getStatusBadgeVariant(inc.status)}>
                        {STATUS_LABELS[inc.status] || inc.status}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant={isOpen ? "outline" : "secondary"}
                        onClick={() => {
                          setActiveIncidentId(isOpen ? null : inc.id);
                          setFeedback(null);
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>
                          {isOpen ? "Close" : "Request Assistance"}
                        </span>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {incidentLinks.length > 0 ? (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                          Active Supporting Departments &amp; Connected Incidents
                        </p>
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                          {incidentLinks.map((lnk) => {
                            const supportName =
                              deptById.get(lnk.department_id) || "Department";
                            const connectedInc = lnk.connected_incident_id
                              ? incidentById.get(lnk.connected_incident_id)
                              : null;
                            return (
                              <div
                                key={lnk.id}
                                className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-3 text-xs space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                                    <ArrowRightLeft className="h-3.5 w-3.5 text-[#0D9488]" />
                                    {supportName}
                                  </span>
                                  <Badge variant="default">
                                    {COORDINATION_STATUS_LABELS[
                                      lnk.coordination_status
                                    ] || lnk.coordination_status}
                                  </Badge>
                                </div>
                                {connectedInc && (
                                  <p className="text-[#475569] dark:text-slate-400">
                                    Connected incident: {connectedInc.title} (
                                    {connectedInc.locality})
                                  </p>
                                )}
                                {lnk.investigation_hint && (
                                  <p className="text-[#475569] dark:text-slate-300">
                                    Investigation note: {lnk.investigation_hint}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
                        <span>Potential supporting departments to inspect:</span>
                        {suggestedLinks.length > 0 ? (
                          suggestedLinks.map((link) => (
                            <Badge
                              key={link.relatedDepartment}
                              variant="default"
                              title={link.investigationHint}
                            >
                              {link.relatedDepartment}
                            </Badge>
                          ))
                        ) : (
                          <span>None suggested</span>
                        )}
                      </div>
                    )}

                    {isOpen && (
                      <div className="mt-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0F1D30] p-4 space-y-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`dept-${inc.id}`}
                              className="block text-xs font-semibold mb-1 text-[#0B1F3A] dark:text-slate-200"
                            >
                              Supporting Department *
                            </label>
                            <select
                              id={`dept-${inc.id}`}
                              value={targetDeptId}
                              onChange={(e) => setTargetDeptId(e.target.value)}
                              className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 py-2 text-xs"
                            >
                              <option value="">Select department...</option>
                              {departments
                                .filter((d) => d.id !== inc.primary_department_id)
                                .map((d) => (
                                  <option key={d.id} value={d.id}>
                                    {d.name}
                                  </option>
                                ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor={`conn-${inc.id}`}
                              className="block text-xs font-semibold mb-1 text-[#0B1F3A] dark:text-slate-200"
                            >
                              Connected Incident (Optional)
                            </label>
                            <select
                              id={`conn-${inc.id}`}
                              value={connectedIncidentId}
                              onChange={(e) =>
                                setConnectedIncidentId(e.target.value)
                              }
                              className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 py-2 text-xs"
                            >
                              <option value="">None</option>
                              {incidents
                                .filter((other) => other.id !== inc.id)
                                .map((other) => (
                                  <option key={other.id} value={other.id}>
                                    {other.title} ({other.locality})
                                  </option>
                                ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor={`hint-${inc.id}`}
                            className="block text-xs font-semibold mb-1 text-[#0B1F3A] dark:text-slate-200"
                          >
                            Investigation Recommendation
                          </label>
                          <input
                            id={`hint-${inc.id}`}
                            type="text"
                            value={hint}
                            onChange={(e) => setHint(e.target.value)}
                            placeholder="e.g., Inspect nearby water main before road resurfacing"
                            className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="flex justify-end">
                          <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            disabled={submitting}
                            onClick={() => handleRequestAssistance(inc.id)}
                          >
                            {submitting
                              ? "Submitting..."
                              : "Submit Assistance Request"}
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
