"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, History, MapPin, PlusCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatShortDate } from "@/lib/utilities/complaint-status";

interface OpenIncident {
  id: string;
  title: string;
  locality: string;
  primary_department_id: string | null;
}

interface ResolutionRow {
  id: string;
  locality: string;
  action_taken: string;
  resolved_in_hours: number | null;
  verified_by_citizens: boolean;
  created_at: string;
}

export default function AuthorityResolutionsPage() {
  const [openIncidents, setOpenIncidents] = useState<OpenIncident[]>([]);
  const [resolutions, setResolutions] = useState<ResolutionRow[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [hours, setHours] = useState("24");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const [incRes, resRes] = await Promise.all([
      supabase
        .from("incidents")
        .select("id, title, locality, primary_department_id")
        .neq("status", "resolved")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("resolutions")
        .select(
          "id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    setOpenIncidents((incRes.data as OpenIncident[]) ?? []);
    setResolutions((resRes.data as ResolutionRow[]) ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setErrorMsg(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !selectedIncidentId || !actionTaken.trim()) return;

    const inc = openIncidents.find((i) => i.id === selectedIncidentId);
    const { error } = await supabase.rpc("authority_record_resolution", {
      p_incident_id: selectedIncidentId,
      p_department_id: inc?.primary_department_id ?? null,
      p_action_taken: actionTaken.trim(),
      p_resolved_in_hours: Number(hours) || null,
    });

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setActionTaken("");
    setSelectedIncidentId("");
    setFeedback("Resolution recorded and citizens notified for verification.");
    await load();
  };

  const filteredResolutions = resolutions.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.action_taken.toLowerCase().includes(q) ||
      r.locality.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardShell role="authority" title="Resolution Memory" breadcrumb="Resolutions">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-[#2563EB]" />
              <span>Record New Incident Resolution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRecord} className="space-y-4">
              {feedback && (
                <p className="text-xs font-medium text-[#059669]">{feedback}</p>
              )}
              {errorMsg && (
                <p className="text-xs font-medium text-[#DC2626]">{errorMsg}</p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="res-inc">Target Open Incident</Label>
                  <select
                    id="res-inc"
                    value={selectedIncidentId}
                    onChange={(e) => setSelectedIncidentId(e.target.value)}
                    required
                    className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm"
                  >
                    <option value="">Select incident to resolve...</option>
                    {openIncidents.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.title} ({i.locality})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="res-hrs">Resolution Duration (Hours)</Label>
                  <Input
                    id="res-hrs"
                    type="number"
                    min={1}
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="res-action">Recorded Action Taken</Label>
                <Input
                  id="res-action"
                  value={actionTaken}
                  onChange={(e) => setActionTaken(e.target.value)}
                  placeholder="Describe the verified field repair or resolution action..."
                  required
                />
              </div>

              <Button type="submit" variant="primary">
                Record Resolution &amp; Request Verification
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle className="text-base flex items-center gap-2">
              <History className="h-4 w-4 text-[#0D9488]" />
              <span>Historical Resolution Memory</span>
            </CardTitle>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search past actions or locality..."
              className="max-w-xs h-9 text-xs"
            />
          </CardHeader>
          <CardContent className="space-y-3">
            {filteredResolutions.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No recorded resolutions match your search yet.
              </p>
            ) : (
              filteredResolutions.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-[#475569] dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      {r.locality} • {formatShortDate(r.created_at)}
                      {r.resolved_in_hours ? ` • ${r.resolved_in_hours}h` : ""}
                    </span>
                    <Badge variant={r.verified_by_citizens ? "emerald" : "saffron"}>
                      <CheckCircle2 className="h-3 w-3" />
                      <span>
                        {r.verified_by_citizens ? "Citizen Verified" : "Awaiting Verification"}
                      </span>
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                    {r.action_taken}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
