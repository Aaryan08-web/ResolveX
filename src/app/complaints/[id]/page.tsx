"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Clock,
  Globe,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  formatShortDate,
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

interface ComplaintDetail {
  id: string;
  tracking_id: string | null;
  title: string | null;
  description: string;
  language_code: string;
  locality: string;
  city: string | null;
  state: string | null;
  landmark: string | null;
  status: string;
  is_emergency: boolean;
  semantic_status: string;
  recommended_department_id: string | null;
  matched_incident_id: string | null;
  created_at: string;
}

interface StatusEvent {
  id: string;
  previous_status: string | null;
  new_status: string;
  public_note: string | null;
  created_at: string;
}

interface SignedAttachment {
  id: string;
  file_name: string;
  signedUrl: string;
}

export default function ComplaintDetailPage() {
  const params = useParams<{ id: string }>();
  const complaintId = params?.id;

  const [loading, setLoading] = useState(true);
  const [complaint, setComplaint] = useState<ComplaintDetail | null>(null);
  const [departmentName, setDepartmentName] = useState<string>("Pending Review");
  const [timeline, setTimeline] = useState<StatusEvent[]>([]);
  const [attachments, setAttachments] = useState<SignedAttachment[]>([]);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      if (!complaintId) return;
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Enforce ownership client + RLS
      const { data: comp, error } = await supabase
        .from("complaints")
        .select("*")
        .eq("id", complaintId)
        .eq("citizen_id", user.id)
        .maybeSingle();

      if (error || !comp) {
        setNotFoundError(true);
        setLoading(false);
        return;
      }

      const detail = comp as ComplaintDetail;
      setComplaint(detail);

      if (detail.recommended_department_id) {
        const { data: dept } = await supabase
          .from("departments")
          .select("name")
          .eq("id", detail.recommended_department_id)
          .maybeSingle();
        if (dept?.name) setDepartmentName(String(dept.name));
      }

      if (detail.matched_incident_id) {
        const { data: hist } = await supabase.rpc("get_citizen_status_history", {
          target_incident_id: detail.matched_incident_id,
        });
        setTimeline((hist as StatusEvent[]) ?? []);
      }

      const { data: attRows } = await supabase
        .from("complaint_attachments")
        .select("id, file_name, storage_path")
        .eq("complaint_id", detail.id)
        .eq("citizen_id", user.id);

      if (attRows && attRows.length > 0) {
        const signedList: SignedAttachment[] = [];
        for (const row of attRows) {
          const { data: signed } = await supabase.storage
            .from("complaint-evidence")
            .createSignedUrl(row.storage_path, 3600);
          if (signed?.signedUrl) {
            signedList.push({
              id: row.id,
              file_name: row.file_name,
              signedUrl: signed.signedUrl,
            });
          }
        }
        setAttachments(signedList);
      }

      setLoading(false);
    };

    loadDetail();
  }, [complaintId]);

  return (
    <DashboardShell
      role="citizen"
      title={complaint?.tracking_id || "Complaint Details"}
      breadcrumb="Complaint Detail"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <Link href="/complaints" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to My Complaints</span>
        </Link>

        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : notFoundError || !complaint ? (
          <Card>
            <CardContent className="p-8 text-center space-y-3">
              <p className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Complaint not found or access denied
              </p>
              <p className="text-xs text-[#64748B]">
                You can only view complaints that belong to your authenticated citizen account.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-wrap flex-row items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-[#2563EB]">
                    {complaint.tracking_id || complaint.id}
                  </span>
                  <CardTitle className="text-xl">
                    {complaint.title || "Citizen Civic Complaint"}
                  </CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  {complaint.is_emergency && (
                    <Badge variant="saffron">
                      <ShieldAlert className="h-3 w-3" />
                      Emergency Flagged
                    </Badge>
                  )}
                  <Badge variant={getStatusBadgeVariant(complaint.status)}>
                    {STATUS_LABELS[complaint.status] || complaint.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4 text-sm leading-relaxed text-[#0F172A] dark:text-slate-100 whitespace-pre-wrap">
                  {complaint.description}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-3">
                    <span className="text-[#64748B] flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
                      Department
                    </span>
                    <p className="mt-1 font-semibold text-[#0B1F3A] dark:text-white">
                      {departmentName}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-3">
                    <span className="text-[#64748B] flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      Location
                    </span>
                    <p className="mt-1 font-semibold text-[#0B1F3A] dark:text-white">
                      {[complaint.locality, complaint.city, complaint.state]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] p-3">
                    <span className="text-[#64748B] flex items-center gap-1">
                      <Globe className="h-3.5 w-3.5 text-[#F59E0B]" />
                      Language &amp; Date
                    </span>
                    <p className="mt-1 font-semibold text-[#0B1F3A] dark:text-white">
                      {complaint.language_code.toUpperCase()} •{" "}
                      {formatShortDate(complaint.created_at)}
                    </p>
                  </div>
                </div>

                {attachments.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Private Photographic Evidence
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#1E324D]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={att.signedUrl}
                            alt={att.file_name}
                            className="h-32 w-full object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Citizen-Safe Status Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#2563EB]" />
                  <span>Resolution Timeline</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {timeline.length === 0 ? (
                  <p className="text-xs text-[#64748B]">
                    Initial submission recorded. Further updates will appear as the department reviews this incident.
                  </p>
                ) : (
                  <ol className="relative border-l border-[#E2E8F0] dark:border-[#1E324D] ml-2 space-y-5">
                    {timeline.map((ev) => (
                      <li key={ev.id} className="ml-5">
                        <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-[#2563EB]" />
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={getStatusBadgeVariant(ev.new_status)}>
                            {STATUS_LABELS[ev.new_status] || ev.new_status}
                          </Badge>
                          <span className="text-xs text-[#64748B]">
                            {formatShortDate(ev.created_at)}
                          </span>
                        </div>
                        {ev.public_note && (
                          <p className="mt-1.5 text-sm text-[#0F172A] dark:text-slate-200">
                            {ev.public_note}
                          </p>
                        )}
                      </li>
                    ))}
                  </ol>
                )}

                <div className="mt-5 flex flex-wrap gap-3 pt-4 border-t border-[#E2E8F0] dark:border-[#1E324D]">
                  <Link href="/resolutions">
                    <Button variant="outline" size="sm">
                      Go to Resolution Verification
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
