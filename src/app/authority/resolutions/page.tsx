"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, History, MapPin, PlusCircle, Search } from "lucide-react";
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
  similarity?: number;
}

export default function AuthorityResolutionsPage() {
  const [openIncidents, setOpenIncidents] = useState<OpenIncident[]>([]);
  const [resolutions, setResolutions] = useState<ResolutionRow[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState("");
  const [actionTaken, setActionTaken] = useState("");
  const [hours, setHours] = useState("24");
  const [search, setSearch] = useState("");
  const [searchMode, setSearchMode] = useState<string | null>(null);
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
    if (!selectedIncidentId || !actionTaken.trim()) return;

    const inc = openIncidents.find((i) => i.id === selectedIncidentId);
    const res = await fetch("/api/resolutions/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        incidentId: selectedIncidentId,
        departmentId: inc?.primary_department_id ?? null,
        actionTaken: actionTaken.trim(),
        resolvedInHours: Number(hours) || null,
        locality: inc?.locality ?? "",
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to record resolution.");
      return;
    }

    setActionTaken("");
    setSelectedIncidentId("");
    setFeedback(
      data.embeddingStored
        ? "Resolution recorded, embedded with Param 2, and citizens notified."
        : "Resolution recorded and citizens notified."
    );
    await load();
  };

  const handleSemanticSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) {
      setSearchMode(null);
      await load();
      return;
    }
    const res = await fetch("/api/resolutions/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q }),
    });
    const data = await res.json();
    if (res.ok) {
      setResolutions(data.results ?? []);
      setSearchMode(
        data.mode === "param2_semantic"
          ? `Param 2 Semantic Retrieval (${data.latencyMs} ms)`
          : "Keyword Fallback"
      );
    }
  };

  return (
    <DashboardShell role="authority" title="Resolution Memory" breadcrumb="Resolutions">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PlusCircle className="h-4 w-4 text-[#2563EB]" />
              <span>Record New Incident Resolution (with Param 2 Memory)</span>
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
                Record Resolution &amp; Store Vector
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4 text-[#0D9488]" />
                <span>Cross-Language Resolution Memory Search</span>
              </CardTitle>
              {searchMode && (
                <p className="mt-1 text-xs text-[#2563EB] font-medium">{searchMode}</p>
              )}
            </div>
            <form onSubmit={handleSemanticSearch} className="flex gap-2">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search past solutions in EN / HI / MR..."
                className="max-w-xs h-9 text-xs"
              />
              <Button type="submit" size="sm" variant="outline">
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
              </Button>
            </form>
          </CardHeader>
          <CardContent className="space-y-3">
            {resolutions.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                No recorded resolutions match your search yet.
              </p>
            ) : (
              resolutions.map((r) => (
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
