"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  History,
  ImagePlus,
  Layers,
  Loader2,
  MapPin,
  Mic,
  Navigation,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { LeafletMapPicker } from "@/components/maps/LeafletMapPicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { MUMBAI_MULTILINGUAL_REPORTS } from "@/data/demo/mumbai-multilingual-reports";
import {
  ALLOWED_EVIDENCE_MIME_TYPES,
  MAX_EVIDENCE_FILES,
  MAX_EVIDENCE_FILE_BYTES,
} from "@/lib/validations/complaint";
import { SearchableCategoryDropdown } from "@/components/forms/SearchableCategoryDropdown";
import { cn } from "@/lib/utilities/cn";

interface DepartmentRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
}

interface CandidateIncident {
  id: string;
  title: string;
  locality: string;
  status: string;
  community_confirmations: number;
  created_at: string;
  matchReasons?: string[];
}

interface PotentialRecurrence {
  resolutionId: string;
  locality: string;
  actionTaken: string;
  verifiedByCitizens: boolean;
}

interface ConnectedDeptLink {
  relatedDepartment: string;
  investigationHint: string;
}

interface UploadedAttachment {
  storagePath: string;
  fileName: string;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  sizeBytes: number;
  previewUrl: string;
}

const EXAMPLE_SUGGESTIONS = [
  "No drinking water supply in our lane since yesterday morning.",
  "मुख्य सड़क पर बड़े गड्ढे हो गए हैं, रात में दुर्घटना का खतरा है।",
  "आमच्या परिसरातील कचरा कुंडी तीन दिवसांपासून उचललेली नाही.",
];

export default function ReportIssuePage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);

  // Step 1 state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [languageCode, setLanguageCode] = useState("en");
  const [optionalCategory, setOptionalCategory] = useState("");
  const [isEmergency, setIsEmergency] = useState(false);

  // Step 2 state
  const [stateName, setStateName] = useState("");
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [ward, setWard] = useState("");
  const [landmark, setLandmark] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Step 3 state
  const [relatedIssues, setRelatedIssues] = useState<{id:string;title:string;department:string}[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisUnavailableMsg, setAnalysisUnavailableMsg] = useState<string | null>(null);
  const [recommendedDeptName, setRecommendedDeptName] = useState<string | null>(null);
  const [secondaryDeptName, setSecondaryDeptName] = useState<string | null>(null);
  const [requiresHumanReview, setRequiresHumanReview] = useState(true);
  const [analysisRationale, setAnalysisRationale] = useState<string | null>(null);
  const [semanticStatus, setSemanticStatus] = useState<
    "pending" | "completed" | "unavailable" | "failed"
  >("pending");
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");
  const [candidateIncidents, setCandidateIncidents] = useState<CandidateIncident[]>([]);
  const [candidateWarning, setCandidateWarning] = useState<string | null>(null);
  const [potentialRecurrences, setPotentialRecurrences] = useState<PotentialRecurrence[]>([]);
  const [connectedDepartments, setConnectedDepartments] = useState<ConnectedDeptLink[]>([]);
  const [relatedToRecurring, setRelatedToRecurring] = useState(false);
  const [joinIncidentId, setJoinIncidentId] = useState<string | null>(null);

  // Step 4 state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedTrackingId, setCopiedTrackingId] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    complaintId: string;
    trackingId: string;
    incidentId: string;
    semanticStatus?: string;
    embeddingWarning?: string | null;
    departmentName?: string;
    submittedAt?: string;
  } | null>(null);

  const selectedLanguageMeta = MUMBAI_MULTILINGUAL_REPORTS.find(
    (l) => l.code === languageCode
  );

  useEffect(() => {
    const loadInitial = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const [deptRes, userRes] = await Promise.all([
        supabase.from("departments").select("id, slug, name, description").order("name"),
        supabase.auth.getUser(),
      ]);

      if (deptRes.data) {
        setDepartments(deptRes.data as DepartmentRecord[]);
      }

      if (userRes.data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("preferred_language, locality, city, state, ward")
          .eq("id", userRes.data.user.id)
          .maybeSingle();

        if (profile?.preferred_language) setLanguageCode(String(profile.preferred_language));
        if (profile?.locality) setLocality(String(profile.locality));
        if (profile?.city) setCity(String(profile.city));
        if (profile?.state) setStateName(String(profile.state));
        if (profile?.ward) setWard(String(profile.ward));
      }
    };

    loadInitial();
  }, []);

  const handleReset = () => {
    setTitle("");
    setDescription("");
    setOptionalCategory("");
    setIsEmergency(false);
    setUploadError(null);
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus("Geolocation is not supported by your browser. Please enter location manually.");
      return;
    }
    setGeoStatus("Requesting location permission...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(6)));
        setLng(Number(pos.coords.longitude.toFixed(6)));
        setGeoStatus("Location coordinates captured. You can refine on the map or fill locality details below.");
      },
      () => {
        setGeoStatus("Location permission denied or unavailable. Manual entry remains fully operational.");
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleFileSelection = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadError(null);

    if (attachments.length + files.length > MAX_EVIDENCE_FILES) {
      setUploadError(`You can upload up to ${MAX_EVIDENCE_FILES} images.`);
      return;
    }

    setUploadingFile(true);
    for (const file of Array.from(files)) {
      if (
        !ALLOWED_EVIDENCE_MIME_TYPES.includes(
          file.type as (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number]
        )
      ) {
        setUploadError(`Unsupported format (${file.name}). Use JPG, PNG, or WebP.`);
        continue;
      }
      if (file.size > MAX_EVIDENCE_FILE_BYTES) {
        setUploadError(`${file.name} exceeds 5 MB limit.`);
        continue;
      }

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/evidence/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          setUploadError(data.error || "Failed to upload image.");
        } else {
          const previewUrl = URL.createObjectURL(file);
          setAttachments((prev) => [
            ...prev,
            {
              storagePath: data.storagePath,
              fileName: data.fileName,
              mimeType: data.mimeType,
              sizeBytes: data.sizeBytes,
              previewUrl,
            },
          ]);
        }
      } catch {
        setUploadError("Network error uploading evidence. You may continue without photos.");
      }
    }
    setUploadingFile(false);
  };

  const runIntelligentMatching = async () => {
    setAnalyzing(true);
    setJoinIncidentId(null);
    setSecondaryDeptName(null);
    setSelectedDeptId(departments.find(d => d.name === optionalCategory)?.id ?? "");
    setCandidateWarning("Matching pending");
    setRelatedIssues([]);
    setAnalysisUnavailableMsg(null);
    setCandidateIncidents([]);

    setPotentialRecurrences([]);
    setConnectedDepartments([]);
    setRelatedToRecurring(false);

    try {
      const res = await fetch("/api/intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: description.trim(),
          optionalCategory,
          languageCode,
          locality: locality.trim() || undefined,
          lat,
          lng,
          dimension: 2048,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSemanticStatus("unavailable");
        setRequiresHumanReview(true);
        setAnalysisUnavailableMsg(
          "Automated semantic analysis is currently unavailable. You can select a department manually or submit for human review."
        );
      } else {
        setSemanticStatus("completed");
        setRelatedIssues(data.relatedIssues ?? []);
        const rec = data.recommendation;
        setRecommendedDeptName(rec.primaryDepartment);
        setSecondaryDeptName(rec.secondaryDepartment);
        setRequiresHumanReview(Boolean(rec.requiresHumanReview));
        setAnalysisRationale(rec.rationale);
        setCandidateIncidents((data.candidateIncidents as CandidateIncident[]) ?? []);
        setCandidateWarning(data.candidateWarning ? String(data.candidateWarning) : null);
        setPotentialRecurrences((data.potentialRecurrences as PotentialRecurrence[]) ?? []);
        setConnectedDepartments((data.connectedDepartments as ConnectedDeptLink[]) ?? []);

        const matchedDept = departments.find((d) => d.name === rec.primaryDepartment);
        if (matchedDept) {
          setSelectedDeptId(matchedDept.id);
        }
      }
    } catch {
      setSemanticStatus("failed");
      setRequiresHumanReview(true);
      setAnalysisUnavailableMsg(
        "Unable to reach semantic analysis service. You can select a department manually or submit for human review."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleNextFromStep1 = () => {
    if (description.trim().length < 10) return;
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (locality.trim().length < 2) return;
    setStep(3);
    runIntelligentMatching();
  };

  const handleSubmitComplaint = async () => {
    if (submitting) return;
    setSubmitError(null);
    setSubmitting(true);

    const secondaryDept = departments.find((d) => d.name === secondaryDeptName);

    try {
      const res = await fetch("/api/complaints/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          languageCode,
          locality,
          city,
          state: stateName,
          ward,
          landmark,
          optionalCategory,
          isEmergency,
          privateLat: lat,
          privateLng: lng,
          recommendedDepartmentId: selectedDeptId || null,
          secondaryDepartmentId: secondaryDept?.id || null,
          requiresReview: requiresHumanReview,
          semanticStatus,
          joinIncidentId,
          attachments: attachments.map((a) => ({
            storagePath: a.storagePath,
            fileName: a.fileName,
            mimeType: a.mimeType,
            sizeBytes: a.sizeBytes,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError("We could not save your complaint right now. Please try again.");
        setSubmitting(false);
        return;
      }

      const deptName =
        departments.find((d) => d.id === selectedDeptId)?.name ||
        recommendedDeptName ||
        "Pending Human Review";

      setSubmittedResult({
        complaintId: data.complaintId,
        trackingId: data.trackingId,
        incidentId: data.incidentId,
        semanticStatus: data.semanticStatus,
        embeddingWarning: data.embeddingWarning ?? null,
        departmentName: deptName,
        submittedAt: new Intl.DateTimeFormat("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date()),
      });
    } catch {
      setSubmitError("Network error while submitting complaint.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <DashboardShell role="citizen" title="Complaint Submitted" breadcrumb="Report">
        <div className="mx-auto max-w-2xl">
          <Card className="border-emerald-200 dark:border-emerald-800/60">
            <CardContent className="p-8 text-center space-y-5">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-[#059669]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <Badge variant="emerald">Saved Successfully</Badge>
                <h2 className="mt-3 text-2xl font-bold text-[#0B1F3A] dark:text-white">
                  Complaint Submitted Successfully
                </h2>
                <p className="mt-1.5 text-sm text-[#475569] dark:text-slate-300">
                  Save your tracking ID below to follow department updates and resolution verification.
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4 space-y-3">
                <p className="text-xs uppercase tracking-wider text-[#64748B]">
                  Complaint Tracking ID
                </p>
                <div className="flex items-center justify-center gap-2">
                  <p className="font-mono text-2xl font-bold text-[#2563EB]">
                    {submittedResult.trackingId}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(submittedResult.trackingId);
                      setCopiedTrackingId(true);
                      setTimeout(() => setCopiedTrackingId(false), 2000);
                    }}
                    aria-label="Copy tracking ID"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] px-2.5 text-xs font-medium text-[#0B1F3A] dark:text-white hover:bg-slate-50 cursor-pointer"
                  >
                    {copiedTrackingId ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#059669]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#1E324D] text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-[#64748B] block">Department</span>
                    <span className="font-semibold text-[#0B1F3A] dark:text-white">
                      {submittedResult.departmentName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Current Status</span>
                    <span className="font-semibold text-[#2563EB]">
                      {joinIncidentId ? "Grouped" : "Submitted"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#64748B] block">Submitted</span>
                    <span className="font-semibold text-[#0B1F3A] dark:text-white">
                      {submittedResult.submittedAt}
                    </span>
                  </div>
                </div>
              </div>

              {(submittedResult.embeddingWarning ||
                submittedResult.semanticStatus === "unavailable" ||
                submittedResult.semanticStatus === "failed") && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 text-left">
                  Your complaint and tracking ID are safely saved. Intelligent semantic indexing is pending and will be processed for authority review.
                </div>
              )}

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link href={`/complaints/${submittedResult.complaintId}`}>
                  <Button variant="primary">View Complaint</Button>
                </Link>
                <Link href={`/track?id=${encodeURIComponent(submittedResult.trackingId)}`}>
                  <Button variant="outline">Track Progress</Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSubmittedResult(null);
                    setStep(1);
                    handleReset();
                  }}
                >
                  Report Another Issue
                </Button>
                <Link href="/dashboard">
                  <Button variant="ghost">Return to Dashboard</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    );
  }

  const stepsMeta = [
    { num: 1, label: "Describe Issue" },
    { num: 2, label: "Location & Evidence" },
    { num: 3, label: "Intelligent Matching" },
    { num: 4, label: "Review & Submit" },
  ] as const;

  return (
    <DashboardShell role="citizen" title="Report an Issue" breadcrumb="Report">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Progress Stepper */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {stepsMeta.map((s) => (
            <div
              key={s.num}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors",
                step === s.num
                  ? "border-[#2563EB] bg-[#2563EB] text-white"
                  : step > s.num
                    ? "border-[#0D9488]/40 bg-teal-50 dark:bg-teal-950/30 text-[#0D9488] dark:text-teal-300"
                    : "border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] text-[#64748B]"
              )}
            >
              <span className="font-mono mr-1.5">0{s.num}</span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        {/* STEP 1: Describe the Issue */}
        {step === 1 && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Step 1 — Describe the Issue</CardTitle>
              <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Clear</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rep-lang">Complaint Language</Label>
                  <select
                    id="rep-lang"
                    value={languageCode}
                    onChange={(e) => setLanguageCode(e.target.value)}
                    className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm text-[#0F172A] dark:text-white"
                  >
                    {MUMBAI_MULTILINGUAL_REPORTS.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.nativeName} ({lang.englishName})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rep-cat">{languageCode === "hi" ? "श्रेणी (वैकल्पिक)" : languageCode === "mr" ? "श्रेणी (पर्यायी)" : "Category (optional)"}</Label>
                  <SearchableCategoryDropdown
                    id="rep-cat"
                    value={optionalCategory}
                    onChange={setOptionalCategory}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="rep-title">Short Title (Optional)</Label>
                <Input
                  id="rep-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Brief summary of the problem"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="rep-desc">Detailed Description *</Label>
                  <span className="text-xs text-[#64748B]">
                    {description.length} / 4000
                  </span>
                </div>
                <textarea
                  id="rep-desc"
                  rows={5}
                  dir={selectedLanguageMeta?.dir || "ltr"}
                  lang={languageCode}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={4000}
                  placeholder="Describe the civic issue in your own language. You do not need to know the department name."
                  className="w-full rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] p-3.5 text-sm text-[#0F172A] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                />
                {description.trim().length > 0 && description.trim().length < 10 && (
                  <p className="text-xs text-[#DC2626]">
                    Please enter at least 10 characters.
                  </p>
                )}
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-3 text-xs text-[#475569] dark:text-slate-300">
                <Mic className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                <span>
                  <strong>Voice typing tip:</strong> Tap the microphone icon on your phone or OS keyboard to dictate in your preferred Indian language, then review and edit the text before continuing.
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#64748B]">
                  Example descriptions (click to insert):
                </p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_SUGGESTIONS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setDescription(ex)}
                      className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] px-3 py-1.5 text-left text-xs text-[#0F172A] dark:text-slate-200 hover:border-[#2563EB] cursor-pointer"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-red-200/70 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 p-3 text-xs font-medium text-[#0B1F3A] dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isEmergency}
                  onChange={(e) => setIsEmergency(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                <ShieldAlert className="h-4 w-4 text-[#DC2626]" />
                <span>
                  This involves an immediate safety or emergency hazard (exposed live wires, open manhole, collapsed road).
                </span>
              </label>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  disabled={description.trim().length < 10}
                  onClick={handleNextFromStep1}
                >
                  <span>Continue to Location &amp; Evidence</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Location & Evidence */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2 — Location and Evidence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                    Pinpoint the Civic Issue Location
                  </p>
                  <p className="text-xs text-[#475569] dark:text-slate-400">
                    Use GPS, click on the map, or enter your locality manually. Exact coordinates remain private.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={handleDetectLocation}>
                  <Navigation className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Use Current Location</span>
                </Button>
              </div>

              {geoStatus && (
                <p className="text-xs text-[#0D9488] dark:text-teal-300">{geoStatus}</p>
              )}

              <LeafletMapPicker
                lat={lat}
                lng={lng}
                onSelectLocation={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                }}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="rep-locality">Locality / Neighbourhood *</Label>
                  <Input
                    id="rep-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="e.g., Indiranagar, Powai, Civil Lines"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rep-landmark">Nearest Landmark</Label>
                  <Input
                    id="rep-landmark"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g., Near Government School Gate"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rep-city">City / Town</Label>
                  <Input
                    id="rep-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Mumbai, Pune, Nagpur"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rep-state">State / UT</Label>
                  <Input
                    id="rep-state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="e.g., Maharashtra"
                  />
                </div>
              </div>

              {/* Photographic Evidence */}
              <div className="space-y-3 border-t border-[#E2E8F0] dark:border-[#1E324D] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                      Photographic Evidence (Optional)
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Up to 3 images (JPG, PNG, WebP • max 5 MB each). Stored privately.
                    </p>
                  </div>
                  {uploadingFile && <Loader2 className="h-4 w-4 animate-spin text-[#2563EB]" />}
                </div>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-6 text-center hover:border-[#2563EB]/60">
                  <ImagePlus className="h-6 w-6 text-[#2563EB] mb-2" />
                  <span className="text-xs font-semibold text-[#0B1F3A] dark:text-white">
                    Click to select photos or use device camera
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={(e) => handleFileSelection(e.target.files)}
                  />
                </label>

                {uploadError && (
                  <p className="text-xs text-[#DC2626]">{uploadError}</p>
                )}

                {attachments.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {attachments.map((att) => (
                      <div
                        key={att.storagePath}
                        className="relative rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={att.previewUrl}
                          alt={att.fileName}
                          className="h-24 w-full rounded-lg object-cover"
                        />
                        <div className="mt-1.5 flex items-center justify-between text-[11px]">
                          <span className="truncate max-w-[120px]">{att.fileName}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setAttachments((prev) =>
                                prev.filter((a) => a.storagePath !== att.storagePath)
                              )
                            }
                            aria-label={`Remove ${att.fileName}`}
                            className="text-[#DC2626] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={locality.trim().length < 2 || uploadingFile}
                  onClick={handleNextFromStep2}
                >
                  <span>Analyze &amp; Match</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Intelligent Matching */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5 text-[#2563EB]" />
                <span>Step 3 — Intelligent Matching (Param 2 Embedding 1B)</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {analyzing ? (
                <div className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-6">
                  <Loader2 className="h-5 w-5 animate-spin text-[#2563EB]" />
                  <span className="text-sm font-medium">
                    Running server-side Param 2 semantic routing &amp; checking nearby incidents...
                  </span>
                </div>
              ) : (
                <>
                  {analysisUnavailableMsg ? (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                      <p className="font-semibold">
                        Semantic Analysis Pending Live Endpoint Configuration
                      </p>
                      <p>{analysisUnavailableMsg}</p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/60 dark:bg-blue-950/20 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                          Suggested Department
                        </span>
                        {requiresHumanReview && (
                          <Badge variant="saffron">Human Review Flagged</Badge>
                        )}
                      </div>
                      <p className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                        {recommendedDeptName}
                      </p>
                      {secondaryDeptName && (
                        <p className="text-xs text-[#475569] dark:text-slate-300">
                          Supporting suggestion: {secondaryDeptName}
                        </p>
                      )}
                      {analysisRationale && (
                        <p className="text-xs text-[#475569] dark:text-slate-300">
                          {analysisRationale}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Manual / Override Department Selector from Supabase */}
                  <div className="space-y-1.5">
                    <Label htmlFor="rep-dept">
                      Department Selection (Confirm or Override)
                    </Label>
                    <select
                      id="rep-dept"
                      value={selectedDeptId}
                      onChange={(e) => {
                        setSelectedDeptId(e.target.value);
                        setJoinIncidentId(null);
                        setRequiresHumanReview(true);
                        setRelatedIssues([]);
                        setConnectedDepartments([]);
                        setCandidateIncidents([]);
                        setCandidateWarning("Department changed");
                        setSecondaryDeptName(null);
                      }}
                      className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm text-[#0F172A] dark:text-white"
                    >
                      <option value="">Submit for Human Department Review</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Connected Departments Requiring Coordination */}
                  {connectedDepartments.length > 0 && (
                    <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4 space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488] flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5" />
                        <span>Connected Departments Requiring Coordination</span>
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {connectedDepartments.map((cd) => (
                          <div
                            key={cd.relatedDepartment}
                            className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-3 text-xs"
                          >
                            <p className="font-bold text-[#0B1F3A] dark:text-white">
                              {cd.relatedDepartment}
                            </p>
                            <p className="mt-1 text-[#475569] dark:text-slate-300">
                              {cd.investigationHint}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Similar Issues Previously Reported (Recurring Problem Discovery) */}
                  {potentialRecurrences.length > 0 && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                          <History className="h-3.5 w-3.5" />
                          <span>Similar Issues Previously Reported</span>
                        </p>
                        <Badge variant="demo">Possible Recurrence</Badge>
                      </div>
                      <div className="space-y-2">
                        {potentialRecurrences.map((pr) => (
                          <div
                            key={pr.resolutionId}
                            className="rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-3 text-xs space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-[#0B1F3A] dark:text-white">
                                {pr.locality}
                              </span>
                              <Badge variant={pr.verifiedByCitizens ? "emerald" : "default"}>
                                {pr.verifiedByCitizens ? "Citizen Verified" : "Recorded Resolution"}
                              </Badge>
                            </div>
                            <p className="text-[#475569] dark:text-slate-300">
                              Previous action: {pr.actionTaken}
                            </p>
                          </div>
                        ))}
                      </div>
                      <label className="flex items-center gap-2 text-xs font-medium text-[#0B1F3A] dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={relatedToRecurring}
                          onChange={(e) => setRelatedToRecurring(e.target.checked)}
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        <span>
                          Yes, this issue appears to be recurring after a previous resolution.
                        </span>
                      </label>
                    </div>
                  )}

                  {relatedIssues.length > 0 && (
                    <section className="space-y-2 rounded-xl border border-teal-500 p-4 text-sm">
                      <h3 className="font-semibold">Nearby issues in connected departments</h3>
                      <p>These reports may be related. They stay separate for investigation.</p>
                      {relatedIssues.map(issue => <p key={issue.id} dir="auto">{issue.department} · {issue.title}</p>)}
                    </section>
                  )}
                  {/* Duplicate / Shared Incident Discovery */}
                  <div className="space-y-3 border-t border-[#E2E8F0] dark:border-[#1E324D] pt-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                        {languageCode === "hi" ? "संभावित समान शिकायतें" : languageCode === "mr" ? "संभाव्य समान तक्रारी" : "Possible duplicates across languages"} · {locality}
                      </p>
                      {!candidateWarning && (
                        <Badge variant="default">
                          {candidateIncidents.length} found
                        </Badge>
                      )}
                    </div>

                    {candidateWarning ? (
                      <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 p-3.5 text-xs text-amber-900 dark:text-amber-200">
                        {candidateWarning === "Department changed" ? "Department changed. Go back and analyze with the new category to refresh matches." : "Related incident search is temporarily unavailable. You can still submit your report for review."}
                      </div>
                    ) : candidateIncidents.length === 0 ? (
                      <p className="text-xs text-[#64748B]">
                        No open incidents matched this locality yet. Your submission will start a new trackable incident.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {candidateIncidents.map((inc) => {
                          const isJoined = joinIncidentId === inc.id;
                          return (
                            <div
                              key={inc.id}
                              className={cn(
                                "rounded-xl border p-4 transition-colors",
                                isJoined
                                  ? "border-[#0D9488] bg-teal-50/50 dark:bg-teal-950/20"
                                  : "border-[#E2E8F0] dark:border-[#1E324D]"
                              )}
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                                    <bdi>{inc.title}</bdi>
                                  </p>
                                  <p className="text-xs text-[#475569] dark:text-slate-300 flex items-center gap-1 mt-0.5">
                                    <MapPin className="h-3 w-3 text-[#0D9488]" />
                                    {inc.locality} • {inc.community_confirmations} independent confirmation(s)
                                  </p>
                                  {inc.matchReasons && inc.matchReasons.length > 0 && (
                                    <p className="mt-1 text-[11px] text-[#2563EB] dark:text-blue-300">
                                      Signals: {inc.matchReasons.join(" • ")}
                                    </p>
                                  )}
                                </div>
                                <Badge variant="saffron">{inc.status}</Badge>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={isJoined ? "secondary" : "outline"}
                                  onClick={() => setJoinIncidentId(inc.id)}
                                >
                                  YES, I AM ALSO AFFECTED
                                </Button>
                              </div>
                            </div>
                          );
                        })}

                        <Button
                          type="button"
                          size="sm"
                          variant={joinIncidentId === null ? "primary" : "ghost"}
                          onClick={() => setJoinIncidentId(null)}
                        >
                          CREATE A SEPARATE REPORT
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={analyzing}
                  onClick={() => setStep(4)}
                >
                  <span>Review &amp; Submit</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* STEP 4: Review & Submit */}
        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 4 — Review and Submit</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3.5 text-xs text-[#DC2626] dark:text-red-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="space-y-3 rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase text-[#64748B]">
                    Issue Summary
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                {title && <p className="font-bold text-[#0B1F3A] dark:text-white">{title}</p>}
                <p className="text-[#0F172A] dark:text-slate-200 whitespace-pre-wrap">
                  {description}
                </p>
                <p className="text-xs text-[#64748B]">
                  Language: {selectedLanguageMeta?.nativeName || languageCode}
                  {isEmergency && " • Marked as Safety/Emergency Hazard"}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold uppercase text-[#64748B]">Location</span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="font-semibold text-sm text-[#0B1F3A] dark:text-white">
                    {locality}
                  </p>
                  <p className="text-[#475569] dark:text-slate-300">
                    {[landmark, city, stateName].filter(Boolean).join(", ") || "Manual locality"}
                  </p>
                  <p className="text-[#64748B]">
                    {attachments.length} photo(s) attached
                  </p>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 text-xs space-y-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold uppercase text-[#64748B]">Routing</span>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="font-semibold text-sm text-[#0B1F3A] dark:text-white">
                    {departments.find((d) => d.id === selectedDeptId)?.name ||
                      "Pending Human Review"}
                  </p>
                  <p className="text-[#475569] dark:text-slate-300">
                    {joinIncidentId
                      ? "Joining existing shared incident"
                      : "Creating new shared incident"}
                  </p>
                  <p className="text-[#64748B]">Semantic status: {semanticStatus}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => setStep(3)}>
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  onClick={handleSubmitComplaint}
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Submit Complaint</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
