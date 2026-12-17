"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  LeafletMapPicker,
  type MapMarkerItem,
} from "@/components/maps/LeafletMapPicker";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface MapIncident {
  id: string;
  title: string;
  locality: string;
  approx_lat: number | null;
  approx_lng: number | null;
  status: string;
}

export default function AuthorityMapPage() {
  const [incidents, setIncidents] = useState<MapIncident[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("incidents")
        .select("id, title, locality, approx_lat, approx_lng, status")
        .limit(100);
      setIncidents((data as MapIncident[]) ?? []);
    };
    load();
  }, []);

  const markers: MapMarkerItem[] = useMemo(
    () =>
      incidents
        .filter((i) =>
          statusFilter === "all" ? true : i.status === statusFilter
        )
        .filter((i) => i.approx_lat !== null && i.approx_lng !== null)
        .map((i) => ({
          id: i.id,
          lat: i.approx_lat!,
          lng: i.approx_lng!,
          title: i.title,
          subtitle: `${i.locality} (${i.status})`,
        })),
    [incidents, statusFilter]
  );

  return (
    <DashboardShell role="authority" title="Geographic Intelligence" breadcrumb="Map">
      <div className="space-y-4">
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#475569] dark:text-slate-300">
              Showing {markers.length} geolocated incident cluster(s)
            </span>
            <select
              aria-label="Filter map by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-xs"
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="under_review">Under Review</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </CardContent>
        </Card>

        <LeafletMapPicker
          lat={markers[0]?.lat ?? 19.076}
          lng={markers[0]?.lng ?? 72.8777}
          markers={markers}
          interactivePin={false}
          heightClass="h-[460px]"
        />
      </div>
    </DashboardShell>
  );
}
