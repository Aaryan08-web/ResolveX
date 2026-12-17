"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatShortDate } from "@/lib/utilities/complaint-status";

interface ResolutionItem {
  id: string;
  incident_id: string | null;
  locality: string;
  action_taken: string;
  resolved_in_hours: number | null;
  verified_by_citizens: boolean;
  created_at: string;
}

export default function ResolutionVerificationPage() {
  const [resolutions, setResolutions] = useState<ResolutionItem[]>([]);
  const [disputeNotes, setDisputeNotes] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("resolutions")
        .select(
          "id, incident_id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(40);
      setResolutions((data as ResolutionItem[]) ?? []);
    };
    load();
  }, []);

  const handleVerify = async (
    resolutionId: string,
    outcome: "confirmed" | "disputed"
  ) => {
    setError(null);
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const { error: rpcErr } = await supabase.rpc("verify_citizen_resolution", {
      target_resolution_id: resolutionId,
      verification_outcome: outcome,
      verification_notes:
        outcome === "disputed" ? disputeNotes[resolutionId] || "" : null,
    });

    if (rpcErr) {
      setError(rpcErr.message);
      return;
    }

    setFeedback(
      outcome === "confirmed"
        ? "Thank you — resolution confirmed and recorded."
        : "Dispute recorded for administrative review."
    );
    if (outcome === "confirmed") {
      setResolutions((prev) =>
        prev.map((r) =>
          r.id === resolutionId ? { ...r, verified_by_citizens: true } : r
        )
      );
    }
  };

  return (
    <DashboardShell role="citizen" title="Resolution Verification" breadcrumb="Resolutions">
      <div className="mx-auto max-w-4xl space-y-6">
        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-[#059669]">
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-[#DC2626]">
            {error}
          </div>
        )}

        {resolutions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              No resolution records are awaiting verification yet. Once an authority marks an incident resolved, eligible citizens can confirm or dispute it here.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {resolutions.map((res) => (
              <Card key={res.id}>
                <CardContent className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      {res.locality} • {formatShortDate(res.created_at)}
                    </span>
                    <Badge variant={res.verified_by_citizens ? "emerald" : "saffron"}>
                      {res.verified_by_citizens ? "Citizen Verified" : "Pending Verification"}
                    </Badge>
                  </div>

                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                    {res.action_taken}
                  </p>

                  {!res.verified_by_citizens && (
                    <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0] dark:border-[#1E324D] sm:flex-row sm:items-center">
                      <Input
                        value={disputeNotes[res.id] || ""}
                        onChange={(e) =>
                          setDisputeNotes((prev) => ({
                            ...prev,
                            [res.id]: e.target.value,
                          }))
                        }
                        placeholder="Optional reason if disputing..."
                        className="h-9 text-xs"
                      />
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleVerify(res.id, "confirmed")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Confirm</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleVerify(res.id, "disputed")}
                        >
                          <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" />
                          <span>Dispute</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
