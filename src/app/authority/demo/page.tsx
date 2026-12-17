"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitMerge,
  History,
  Inbox,
  Layers,
  LayoutDashboard,
  MapPin,
  RotateCcw,
  Search,
  Shield,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ResolveXLogo } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DEMO_ALERTS,
  DEMO_DEPARTMENTS,
  INITIAL_DEMO_INCIDENTS,
  INITIAL_DEMO_LINKS,
  INITIAL_DEMO_RESOLUTIONS,
  type DemoCrossLink,
  type DemoIncident,
  type DemoResolution,
} from "@/data/demo/government-demo-data";
import {
  getStatusBadgeVariant,
  STATUS_LABELS,
} from "@/lib/utilities/complaint-status";

type DemoTab =
  | "overview"
  | "incidents"
  | "priority"
  | "map"
  | "coordination"
  | "resolutions"
  | "alerts";

const NAV_TABS: Array<{ id: DemoTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "incidents", label: "Consolidated Incidents", icon: Layers },
  { id: "priority", label: "Priority Queue", icon: AlertTriangle },
  { id: "map", label: "Geographic Map", icon: MapPin },
  { id: "coordination", label: "Cross-Department", icon: GitMerge },
  { id: "resolutions", label: "Resolution Memory", icon: History },
  { id: "alerts", label: "Alerts & Analytics", icon: BarChart3 },
];

export default function AuthorityDemoPage() {
  const [activeTab, setActiveTab] = useState<DemoTab>("overview");
  const [incidents, setIncidents] = useState<DemoIncident[]>(INITIAL_DEMO_INCIDENTS);
  const [links, setLinks] = useState<DemoCrossLink[]>(INITIAL_DEMO_LINKS);
  const [resolutions, setResolutions] = useState<DemoResolution[]>(
    INITIAL_DEMO_RESOLUTIONS
  );
  const [expandedIncidents, setExpandedIncidents] = useState<Record<string, boolean>>({
    "DEMO-INC-101": true,
  });
  const [selectedMapIncidentId, setSelectedMapIncidentId] = useState<string>(
    "DEMO-INC-101"
  );
  const [resQuery, setResQuery] = useState("");
  const [coordTargetDept, setCoordTargetDept] = useState("Drainage and Sewage");
  const [coordHint, setCoordHint] = useState("");
  const [newResIncidentId, setNewResIncidentId] = useState("DEMO-INC-101");
  const [newResAction, setNewResAction] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  const handleResetDemo = () => {
    setIncidents(INITIAL_DEMO_INCIDENTS);
    setLinks(INITIAL_DEMO_LINKS);
    setResolutions(INITIAL_DEMO_RESOLUTIONS);
    setExpandedIncidents({ "DEMO-INC-101": true });
    setSelectedMapIncidentId("DEMO-INC-101");
    setResQuery("");
    setNewResAction("");
    setCoordHint("");
    showToast("Demo session state reset to initial Mumbai dataset.");
  };

  const stats = useMemo(() => {
    const totalReports = incidents.reduce(
      (sum, i) => sum + i.originalReports.length,
      0
    );
    const activeGroups = incidents.filter((i) => i.status !== "resolved").length;
    const resolved = incidents.filter((i) => i.status === "resolved").length;
    const consolidatedSaved = totalReports - incidents.length;
    return { totalReports, activeGroups, resolved, consolidatedSaved };
  }, [incidents]);

  const deptChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const inc of incidents) {
      map.set(inc.department, (map.get(inc.department) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({
      name: name.length > 14 ? `${name.slice(0, 12)}…` : name,
      count,
    }));
  }, [incidents]);

  const filteredResolutions = useMemo(() => {
    const q = resQuery.trim().toLowerCase();
    if (!q) return resolutions;
    return resolutions.filter(
      (r) =>
        r.incidentTitle.toLowerCase().includes(q) ||
        r.actionTaken.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.locality.toLowerCase().includes(q)
    );
  }, [resolutions, resQuery]);

  const updateIncident = (
    id: string,
    patch: Partial<Pick<DemoIncident, "status" | "department" | "priorityLevel" | "priorityScore" | "publicNote">>
  ) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? { ...inc, ...patch, updatedAt: "Just now (Demo Session)" }
          : inc
      )
    );
    showToast(
      `Simulated update applied to ${id}. All linked citizen records synchronized in demo state.`
    );
  };

  const handleAddCrossLink = (incidentId: string) => {
    if (!coordTargetDept) return;
    const inc = incidents.find((i) => i.id === incidentId);
    if (!inc) return;
    const newLink: DemoCrossLink = {
      id: `DEMO-LNK-${links.length + 1}`,
      primaryIncidentId: inc.id,
      primaryDepartment: inc.department,
      supportingDepartment: coordTargetDept,
      connectedIncidentId: "DEMO-INC-102",
      coordinationStatus: "requested",
      hint:
        coordHint.trim() ||
        `Simulated cross-department inspection request from ${inc.department} to ${coordTargetDept}.`,
    };
    setLinks((prev) => [newLink, ...prev]);
    setCoordHint("");
    showToast(`Simulated assistance request sent to ${coordTargetDept}.`);
  };

  const handleRecordResolution = () => {
    const inc = incidents.find((i) => i.id === newResIncidentId);
    if (!inc || newResAction.trim().length < 5) {
      showToast("Enter at least 5 characters describing the simulated resolution.");
      return;
    }
    const entry: DemoResolution = {
      id: `DEMO-RES-${resolutions.length + 1}`,
      incidentTitle: inc.title,
      department: inc.department,
      locality: inc.locality,
      actionTaken: newResAction.trim(),
      resolvedInHours: 6,
      verifiedByCitizens: false,
      precomputedSimilarity: 0.89,
    };
    setResolutions((prev) => [entry, ...prev]);
    updateIncident(inc.id, {
      status: "resolved",
      publicNote: newResAction.trim(),
    });
    setNewResAction("");
    showToast(`Simulated resolution recorded for ${inc.id} and added to Resolution Memory.`);
  };

  const selectedMapIncident =
    incidents.find((i) => i.id === selectedMapIncidentId) ?? incidents[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Persistent Demonstration Mode Banner */}
      <div
        role="region"
        aria-label="Demonstration mode notice"
        className="sticky top-0 z-40 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="saffron">Demonstration Mode</Badge>
            <span className="font-semibold">
              Interactive Government Portal Preview (Isolated Mumbai Demo Data)
            </span>
            <span className="hidden md:inline text-amber-800">
              • Local session state only • No production DB writes or admin privileges
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResetDemo}
              className="h-8 bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Demo</span>
            </Button>
            <Link href="/authority/login">
              <Button type="button" size="sm" variant="primary" className="h-8">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Gov Login</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row gap-6 px-4 py-6">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-4">
          <Card className="bg-white">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <Link href="/">
                  <ResolveXLogo size="sm" />
                </Link>
              </div>
              <Badge variant="demo" className="w-full justify-center py-1">
                <Shield className="h-3 w-3" />
                <span>Gov Demo (Read/Sim)</span>
              </Badge>
              <nav aria-label="Government demo sections" className="space-y-1">
                {NAV_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#2563EB] text-white"
                          : "text-[#475569] hover:bg-slate-100"
                      }`}
                    >
                      <tab.icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardContent className="p-4 text-[11px] text-[#475569] space-y-1.5">
              <p className="font-bold text-[#0B1F3A]">Model Compliance</p>
              <p>
                Precomputed similarity scores reflect{" "}
                <strong>BharatGen Param 2 Embedding 1B</strong> (2048d) benchmark
                values. No live credentials or PII are exposed.
              </p>
            </CardContent>
          </Card>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 space-y-6">
          {toast && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-[#059669]"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-[11px] underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Original Citizen Reports",
                value: stats.totalReports,
                icon: Inbox,
                accent: "text-[#2563EB] bg-blue-50",
              },
              {
                label: "Consolidated Incidents",
                value: incidents.length,
                icon: Layers,
                accent: "text-[#0D9488] bg-teal-50",
              },
              {
                label: "Duplicate Items Consolidated",
                value: stats.consolidatedSaved,
                icon: GitMerge,
                accent: "text-[#F59E0B] bg-amber-50",
              },
              {
                label: "Resolved Incidents",
                value: stats.resolved,
                icon: CheckCircle2,
                accent: "text-[#059669] bg-emerald-50",
              },
            ].map((c) => (
              <Card key={c.label} className="bg-white">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-[#475569]">{c.label}</p>
                    <p className="mt-1 text-2xl font-bold text-[#0B1F3A]">
                      {c.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.accent}`}
                  >
                    <c.icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-7 bg-white">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                  <CardTitle className="text-base">
                    Priority Incident Queue (Consolidated)
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("incidents")}
                  >
                    Manage All
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[...incidents]
                    .sort((a, b) => b.priorityScore - a.priorityScore)
                    .map((inc) => (
                      <div
                        key={inc.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#0B1F3A] truncate">
                            {inc.title}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {inc.department} • {inc.originalReports.length} report(s) •{" "}
                            {inc.uniqueCitizens} unique citizen(s)
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="saffron">Score {inc.priorityScore}</Badge>
                          <Badge variant={getStatusBadgeVariant(inc.status)}>
                            {STATUS_LABELS[inc.status] || inc.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                </CardContent>
              </Card>

              <Card className="lg:col-span-5 bg-white">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">
                    Incidents by Department
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptChartData}>
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0D9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB: CONSOLIDATED INCIDENTS */}
          {activeTab === "incidents" && (
            <div className="space-y-4">
              {incidents.map((inc) => {
                const isExpanded = Boolean(expandedIncidents[inc.id]);
                const langs = Array.from(
                  new Set(inc.originalReports.map((r) => r.languageCode))
                );
                return (
                  <Card key={inc.id} className="bg-white">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#2563EB]">
                              {inc.id}
                            </span>
                            <h3 className="text-base font-bold text-[#0B1F3A]">
                              {inc.title}
                            </h3>
                            <Badge variant="demo">Illustrative Demo</Badge>
                          </div>
                          <p className="mt-1 text-xs text-[#475569]">
                            {inc.locality} ({inc.ward}) • {inc.originalReports.length}{" "}
                            report(s) • {inc.uniqueCitizens} unique citizen(s) •
                            Languages: {langs.join(", ")}
                          </p>
                          <p className="mt-1 text-[11px] text-[#64748B]">
                            First: {inc.createdAt} • Updated: {inc.updatedAt}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setExpandedIncidents((prev) => ({
                                ...prev,
                                [inc.id]: !prev[inc.id],
                              }))
                            }
                          >
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                            <span>
                              View Original Reports ({inc.originalReports.length})
                            </span>
                          </Button>
                          <Badge variant={getStatusBadgeVariant(inc.status)}>
                            {STATUS_LABELS[inc.status] || inc.status}
                          </Badge>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
                          <p className="text-xs font-semibold text-[#0B1F3A]">
                            Original Multilingual Reports Consolidated (Precomputed
                            Param 2 Similarity)
                          </p>
                          {inc.originalReports.map((rep) => (
                            <div
                              key={rep.id}
                              className="rounded-lg border border-[#E2E8F0] bg-white p-2.5 text-xs space-y-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-bold text-[#2563EB]">
                                    {rep.trackingId}
                                  </span>
                                  <Badge variant="default">
                                    {rep.languageCode} ({rep.languageName})
                                  </Badge>
                                  <Badge variant="primary">
                                    Sim: {rep.precomputedSimilarity.toFixed(2)}
                                  </Badge>
                                </div>
                                <span className="text-[11px] text-[#64748B]">
                                  {rep.submittedAt}
                                </span>
                              </div>
                              <p className="text-[#0F172A]">{rep.description}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-3 sm:grid-cols-3">
                        <select
                          aria-label={`Status for ${inc.id}`}
                          value={inc.status}
                          onChange={(e) =>
                            updateIncident(inc.id, {
                              status: e.target.value as DemoIncident["status"],
                            })
                          }
                          className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium"
                        >
                          <option value="open">Open</option>
                          <option value="under_review">Under Review</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>

                        <select
                          aria-label={`Department for ${inc.id}`}
                          value={inc.department}
                          onChange={(e) =>
                            updateIncident(inc.id, { department: e.target.value })
                          }
                          className="h-10 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-medium"
                        >
                          {DEMO_DEPARTMENTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>

                        <div className="text-xs text-[#475569] flex items-center">
                          Note: {inc.publicNote}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* TAB: PRIORITY QUEUE */}
          {activeTab === "priority" && (
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">
                  Transparent Priority Queue (Interactive Demo Controls)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[...incidents]
                  .sort((a, b) => b.priorityScore - a.priorityScore)
                  .map((inc) => (
                    <div
                      key={inc.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] p-4"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#0B1F3A]">{inc.title}</p>
                        <p className="text-xs text-[#64748B]">
                          {inc.originalReports.length} report(s) •{" "}
                          {inc.uniqueCitizens} unique citizen(s) • {inc.department}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Priority level for ${inc.id}`}
                          value={inc.priorityLevel}
                          onChange={(e) => {
                            const lvl = e.target.value as DemoIncident["priorityLevel"];
                            const score =
                              lvl === "critical" ? 92 : lvl === "high" ? 75 : 48;
                            updateIncident(inc.id, {
                              priorityLevel: lvl,
                              priorityScore: score,
                            });
                          }}
                          className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-semibold"
                        >
                          <option value="critical">Critical (92)</option>
                          <option value="high">High (75)</option>
                          <option value="standard">Standard (48)</option>
                        </select>
                      </div>
                    </div>
                  ))}
              </CardContent>
            </Card>
          )}

          {/* TAB: GEOGRAPHIC MAP */}
          {activeTab === "map" && (
            <Card className="bg-white">
              <CardHeader>
                <CardTitle className="text-base">
                  Mumbai Ward &amp; Locality Incident Map (Public-Safe Coordinates)
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-2">
                  {incidents.map((inc) => (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => setSelectedMapIncidentId(inc.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                        selectedMapIncident?.id === inc.id
                          ? "border-[#2563EB] bg-blue-50/70"
                          : "border-[#E2E8F0] hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0B1F3A]">
                          {inc.title}
                        </span>
                        <Badge variant={getStatusBadgeVariant(inc.status)}>
                          {STATUS_LABELS[inc.status] || inc.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-[#64748B]">
                        {inc.locality} ({inc.ward}) • Approx: {inc.lat.toFixed(2)},{" "}
                        {inc.lng.toFixed(2)} • {inc.originalReports.length} report(s)
                      </p>
                    </button>
                  ))}
                </div>
                {selectedMapIncident && (
                  <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
                    <Badge variant="primary">Selected Pin</Badge>
                    <h4 className="text-sm font-bold text-[#0B1F3A]">
                      {selectedMapIncident.title}
                    </h4>
                    <p className="text-xs text-[#475569]">
                      Ward: {selectedMapIncident.ward} · Locality:{" "}
                      {selectedMapIncident.locality}
                    </p>
                    <p className="text-xs text-[#475569]">
                      Department: {selectedMapIncident.department}
                    </p>
                    <p className="text-xs text-[#475569]">
                      Reports: {selectedMapIncident.originalReports.length} · Unique
                      Citizens: {selectedMapIncident.uniqueCitizens}
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      Exact residential coordinates are masked to ward/2-decimal
                      grid cells.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* TAB: CROSS-DEPARTMENT COORDINATION */}
          {activeTab === "coordination" && (
            <div className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-base">
                    Cross-Department Infrastructure Connections (Powai Water ↔ Roads)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {links.map((lnk) => (
                    <div
                      key={lnk.id}
                      className="rounded-xl border border-[#E2E8F0] p-4 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1F3A]">
                          {lnk.primaryIncidentId} ({lnk.primaryDepartment}) →{" "}
                          {lnk.supportingDepartment}
                        </span>
                        <Badge variant="primary">{lnk.coordinationStatus}</Badge>
                      </div>
                      <p className="text-[#475569]">
                        Connected Incident: {lnk.connectedIncidentId}
                      </p>
                      <p className="text-[#0D9488]">{lnk.hint}</p>
                    </div>
                  ))}
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                    <p className="text-xs font-bold text-[#0B1F3A]">
                      Simulate Cross-Department Assistance Request (DEMO-INC-101)
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <select
                        aria-label="Supporting department"
                        value={coordTargetDept}
                        onChange={(e) => setCoordTargetDept(e.target.value)}
                        className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                      >
                        {DEMO_DEPARTMENTS.filter((d) => d !== "Water Supply").map(
                          (d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          )
                        )}
                      </select>
                      <Input
                        value={coordHint}
                        onChange={(e) => setCoordHint(e.target.value)}
                        placeholder="Investigation recommendation..."
                        className="h-9 text-xs"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleAddCrossLink("DEMO-INC-101")}
                    >
                      Simulate Assistance Request
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB: RESOLUTION MEMORY */}
          {activeTab === "resolutions" && (
            <div className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-base">
                    Semantic Resolution Memory &amp; Record Resolution (Demo)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      value={resQuery}
                      onChange={(e) => setResQuery(e.target.value)}
                      placeholder="Search historical Mumbai resolutions (e.g. Powai, Sion, valve)..."
                      className="pl-9"
                    />
                  </div>
                  <div className="space-y-2.5">
                    {filteredResolutions.map((res) => (
                      <div
                        key={res.id}
                        className="rounded-xl border border-[#E2E8F0] p-3.5 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0B1F3A]">
                            {res.incidentTitle}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="primary">
                              Precomputed Sim: {res.precomputedSimilarity.toFixed(2)}
                            </Badge>
                            <Badge
                              variant={res.verifiedByCitizens ? "primary" : "default"}
                            >
                              {res.verifiedByCitizens
                                ? "Citizen Verified"
                                : "Awaiting Verification"}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-[#475569]">{res.actionTaken}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {res.department} • Resolved in {res.resolvedInHours}h
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
                    <p className="text-xs font-bold text-[#0B1F3A]">
                      Simulate Recording a New Resolution
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <select
                        aria-label="Incident to resolve"
                        value={newResIncidentId}
                        onChange={(e) => setNewResIncidentId(e.target.value)}
                        className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs"
                      >
                        {incidents.map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.id} — {i.locality}
                          </option>
                        ))}
                      </select>
                      <Input
                        value={newResAction}
                        onChange={(e) => setNewResAction(e.target.value)}
                        placeholder="Action taken (e.g. Repaired distribution valve)..."
                        className="h-9 text-xs sm:col-span-2"
                      />
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={handleRecordResolution}
                    >
                      Simulate Record Resolution
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB: ALERTS & ANALYTICS */}
          {activeTab === "alerts" && (
            <div className="space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#F59E0B]" />
                    <span>Emerging Issue Alerts (Illustrative Statistical Signals)</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {DEMO_ALERTS.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1F3A]">{a.title}</span>
                        <Badge variant="saffron">{a.severity}</Badge>
                      </div>
                      <p className="text-[#475569]">{a.detail}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
