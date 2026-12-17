"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface TrackedComplaint {
  id: string;
  tracking_id: string | null;
  title: string | null;
  description: string;
  locality: string;
  status: string;
  matched_incident_id: string | null;
  created_at: string;
}

interface TimelineEvent {
  id: string;
  new_status: string;
  public_note: string | null;
  created_at: string;
}

export default function TrackComplaintPage() {
  const [queryId, setQueryId] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complaint, setComplaint] = useState<TrackedComplaint | null>(null);
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  const runLookup = async (trackingValue: string) => {
    const trimmed = trackingValue.trim().toUpperCase();
    if (!trimmed) return;
    setSearching(true);
    setError(null);
    setComplaint(null);
    setEvents([]);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase is not configured.");
      setSearching(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("Please sign in to track your complaints.");
      setSearching(false);
      return;
    }

    const { data: comp } = await supabase
      .from("complaints")
      .select(
        "id, tracking_id, title, description, locality, status, matched_incident_id, created_at"
      )
      .eq("citizen_id", user.id)
      .eq("tracking_id", trimmed)
      .maybeSingle();

    if (!comp) {
      setError(
        `No complaint with tracking ID "${trimmed}" was found under your account.`
      );
      setSearching(false);
      return;
    }

    const found = comp as TrackedComplaint;
    setComplaint(found);

    if (found.matched_incident_id) {
      const { data: hist } = await supabase.rpc("get_citizen_status_history", {
        target_incident_id: found.matched_incident_id,
      });
      setEvents((hist as TimelineEvent[]) ?? []);
    }
    setSearching(false);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    if (idParam) {
      setQueryId(idParam);
      runLookup(idParam);
    }
  }, []);

  return (
    <DashboardShell role="citizen" title="Track Complaint" breadcrumb="Track">
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Track by Complaint ID</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runLookup(queryId);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  value={queryId}
                  onChange={(e) => setQueryId(e.target.value)}
                  placeholder="Enter Tracking ID (e.g., RX-2026-000001)"
                  className="pl-9 font-mono"
                />
              </div>
              <Button type="submit" variant="primary" disabled={searching}>
                {searching ? "Searching..." : "Track Complaint"}
              </Button>
            </form>

            {error && (
              <p className="mt-3 text-xs text-[#DC2626]">{error}</p>
            )}
          </CardContent>
        </Card>

        {complaint && (
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-bold text-[#2563EB]">
                  {complaint.tracking_id}
                </p>
                <CardTitle className="mt-1 text-lg">
                  {complaint.title || complaint.description}
                </CardTitle>
                <p className="mt-1 text-xs text-[#64748B]">
                  {complaint.locality} • Submitted {formatShortDate(complaint.created_at)}
                </p>
              </div>
              <Badge variant={getStatusBadgeVariant(complaint.status)}>
                {STATUS_LABELS[complaint.status] || complaint.status}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Verified Database Lifecycle Events
              </h3>
              {events.length === 0 ? (
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <Clock className="h-4 w-4" />
                  <span>Submitted — awaiting department review.</span>
                </div>
              ) : (
                <ol className="relative border-l border-[#E2E8F0] dark:border-[#1E324D] ml-2 space-y-5">
                  {events.map((ev) => (
                    <li key={ev.id} className="ml-5">
                      <span className="absolute -left-2 mt-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#2563EB] text-white">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusBadgeVariant(ev.new_status)}>
                          {STATUS_LABELS[ev.new_status] || ev.new_status}
                        </Badge>
                        <span className="text-xs text-[#64748B]">
                          {formatShortDate(ev.created_at)}
                        </span>
                      </div>
                      {ev.public_note && (
                        <p className="mt-1 text-sm text-[#0F172A] dark:text-slate-200">
                          {ev.public_note}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              )}

              <div className="pt-2">
                <Link href={`/complaints/${complaint.id}`}>
                  <Button variant="outline" size="sm">
                    Open Full Complaint Record
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
