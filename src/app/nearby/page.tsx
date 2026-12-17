"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Navigation, ThumbsUp } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  LeafletMapPicker,
  type MapMarkerItem,
} from "@/components/maps/LeafletMapPicker";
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

interface PublicIncident {
  id: string;
  title: string;
  locality: string;
  approx_lat: number | null;
  approx_lng: number | null;
  primary_department_id: string | null;
  status: string;
  report_count: number;
  community_confirmations: number;
  created_at: string;
}

interface DepartmentItem {
  id: string;
  name: string;
}

export default function NearbyIssuesPage() {
  const [incidents, setIncidents] = useState<PublicIncident[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [confirmedIds, setConfirmedIds] = useState<Set<string>>(new Set());
  const [localityFilter, setLocalityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [centerLat, setCenterLat] = useState<number | null>(19.1197);
  const [centerLng, setCenterLng] = useState<number | null>(72.9051);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const [incRes, deptRes] = await Promise.all([
        supabase
          .from("incidents")
          .select(
            "id, title, locality, approx_lat, approx_lng, primary_department_id, status, report_count, community_confirmations, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(50),
        supabase.from("departments").select("id, name").order("name"),
      ]);

      setIncidents((incRes.data as PublicIncident[]) ?? []);
      setDepartments((deptRes.data as DepartmentItem[]) ?? []);

      if (user) {
        const { data: myConf } = await supabase
          .from("community_confirmations")
          .select("incident_id")
          .eq("citizen_id", user.id);
        setConfirmedIds(
          new Set((myConf ?? []).map((r: { incident_id: string }) => r.incident_id))
        );
      }
    };
    load();
  }, []);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGeoMsg("Geolocation unavailable. Use locality filter below.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenterLat(Number(pos.coords.latitude.toFixed(4)));
        setCenterLng(Number(pos.coords.longitude.toFixed(4)));
        setGeoMsg("Centered map near your current location.");
      },
      () => {
        setGeoMsg("Location permission denied. Filter by locality manually below.");
      }
    );
  };

  const handleConfirm = async (incidentId: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const { data, error } = await supabase.rpc("confirm_community_incident", {
      target_incident_id: incidentId,
    });
    if (!error && Array.isArray(data) && data[0]) {
      const updated = data[0] as { confirmed: boolean; total_confirmations: number };
      setConfirmedIds((prev) => new Set(prev).add(incidentId));
      setIncidents((prev) =>
        prev.map((inc) =>
          inc.id === incidentId
            ? { ...inc, community_confirmations: updated.total_confirmations }
            : inc
        )
      );
    }
  };

  const filtered = useMemo(() => {
    const q = localityFilter.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (statusFilter !== "all" && inc.status !== statusFilter) return false;
      if (deptFilter !== "all" && inc.primary_department_id !== deptFilter)
        return false;
      if (q && !inc.locality.toLowerCase().includes(q) && !inc.title.toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [incidents, localityFilter, statusFilter, deptFilter]);

  const mapMarkers: MapMarkerItem[] = useMemo(
    () =>
      filtered
        .filter((i) => i.approx_lat !== null && i.approx_lng !== null)
        .map((i) => ({
          id: i.id,
          lat: i.approx_lat!,
          lng: i.approx_lng!,
          title: i.title,
          subtitle: `${i.locality} • ${i.community_confirmations} confirmation(s)`,
        })),
    [filtered]
  );

  return (
    <DashboardShell role="citizen" title="Nearby Issues" breadcrumb="Nearby">
      <div className="space-y-6">
        <Card>
          <CardContent className="p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <Input
                value={localityFilter}
                onChange={(e) => setLocalityFilter(e.target.value)}
                placeholder="Filter by locality or issue..."
                className="max-w-xs"
              />
              <select
                aria-label="Filter by department"
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="all">All Categories</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs font-medium"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="under_review">Under Review</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <Button variant="outline" size="sm" onClick={handleUseGps}>
              <Navigation className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>Use Current Location</span>
            </Button>
          </CardContent>
        </Card>

        {geoMsg && <p className="text-xs text-[#0D9488]">{geoMsg}</p>}

        <LeafletMapPicker
          lat={centerLat}
          lng={centerLng}
          markers={mapMarkers}
          interactivePin={false}
          heightClass="h-80"
        />

        <p className="text-[11px] text-[#64748B]">
          Public map displays approximate locality coordinates only to protect citizen residential privacy.
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.length === 0 ? (
            <Card className="md:col-span-2">
              <CardContent className="p-8 text-center text-sm text-[#64748B]">
                No public incidents match your filters yet.
              </CardContent>
            </Card>
          ) : (
            filtered.map((inc) => {
              const alreadyConfirmed = confirmedIds.has(inc.id);
              return (
                <Card key={inc.id}>
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-[#0B1F3A] dark:text-white">
                        {inc.title}
                      </h3>
                      <Badge variant={getStatusBadgeVariant(inc.status)}>
                        {STATUS_LABELS[inc.status] || inc.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      {inc.locality} • {formatShortDate(inc.created_at)}
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] dark:border-[#1E324D]">
                      <span className="text-xs font-semibold text-[#2563EB]">
                        {inc.community_confirmations} independent confirmation(s)
                      </span>
                      <Button
                        size="sm"
                        variant={alreadyConfirmed ? "secondary" : "outline"}
                        disabled={alreadyConfirmed}
                        onClick={() => handleConfirm(inc.id)}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>
                          {alreadyConfirmed ? "Confirmed" : "I Am Also Affected"}
                        </span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
