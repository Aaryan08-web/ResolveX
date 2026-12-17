"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Loader2,
  Play,
  Search,
  ServerOff,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import actualResults from "@/../evaluation/actual_results.json";
import testQueries from "@/../evaluation/test_queries.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utilities/cn";

interface Param2StatusResponse {
  configured: boolean;
  mode: "live" | "demonstration";
  model?: string;
  reason?: string;
  supportedDimensions: number[];
}

interface AnalyzeResponse {
  mode: "live";
  model: string;
  dimension: number;
  latencyMs: number;
  recommendation: {
    primaryDepartment: string;
    secondaryDepartment: string | null;
    requiresHumanReview: boolean;
    rationale: string;
  };
}

export function EvaluationWorkbench() {
  const [status, setStatus] = useState<Param2StatusResponse | null>(null);
  const [description, setDescription] = useState(
    "मुंबईतील पवई परिसरात गेल्या तीन दिवसांपासून पाणी येत नाही."
  );
  const [dimension, setDimension] = useState<number>(2048);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const [predFilter, setPredFilter] = useState<"all" | "correct" | "incorrect">("all");
  const [predSearch, setPredSearch] = useState("");

  useEffect(() => {
    fetch("/api/param2/status")
      .then((res) => res.json())
      .then((data: Param2StatusResponse) => setStatus(data))
      .catch(() => setStatus(null));
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, dimension }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Sign in as a citizen or authority to run live Param 2 inference; recorded benchmark results remain visible below."
            : data.error || `Request failed with status ${res.status}`
        );
      } else {
        setResult(data as AnalyzeResponse);
      }
    } catch {
      setError("Network error while calling /api/intelligence/analyze.");
    } finally {
      setLoading(false);
    }
  };

  const comparisonChartData = useMemo(
    () => [
      {
        name: "Param 2 (2048d)",
        accuracy: Number(
          (actualResults.departmentClassification.overallAccuracy * 100).toFixed(1)
        ),
      },
      {
        name: "Keyword Baseline",
        accuracy: Number(
          (actualResults.departmentClassification.keywordBaselineAccuracy * 100).toFixed(1)
        ),
      },
    ],
    []
  );

  const languageChartData = useMemo(
    () => [
      {
        language: "English",
        accuracy: Number(
          (actualResults.departmentClassification.byLanguage.english * 100).toFixed(1)
        ),
      },
      {
        language: "Hindi",
        accuracy: Number(
          (actualResults.departmentClassification.byLanguage.hindi * 100).toFixed(1)
        ),
      },
      {
        language: "Marathi",
        accuracy: Number(
          (actualResults.departmentClassification.byLanguage.marathi * 100).toFixed(1)
        ),
      },
    ],
    []
  );

  const filteredPredictions = useMemo(() => {
    const q = predSearch.trim().toLowerCase();
    return actualResults.individualPredictions.filter((p) => {
      if (predFilter === "correct" && !p.correct) return false;
      if (predFilter === "incorrect" && p.correct) return false;
      if (q) {
        const hay = `${p.queryId} ${p.originalQuery} ${p.expectedDepartment} ${p.predictedDepartment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [predFilter, predSearch]);

  const keywordCorrectCount = actualResults.individualPredictions.filter(
    (p) => p.keywordCorrect
  ).length;

  return (
    <div className="space-y-8">
      {/* Recorded Benchmark KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4">
          <p className="text-xs text-[#64748B]">Evaluation Dataset</p>
          <p className="mt-1 text-2xl font-bold text-[#0B1F3A] dark:text-white">
            {testQueries.totalQueries} Queries
          </p>
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            36 scenarios × EN / HI / MR • 9 depts
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4">
          <p className="text-xs text-[#64748B]">Param 2 vs Keyword</p>
          <p className="mt-1 text-2xl font-bold text-[#059669]">
            {actualResults.departmentClassification.correctCount} vs {keywordCorrectCount}
          </p>
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            {(actualResults.departmentClassification.overallAccuracy * 100).toFixed(2)}% vs{" "}
            {(actualResults.departmentClassification.keywordBaselineAccuracy * 100).toFixed(2)}%
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4">
          <p className="text-xs text-[#64748B]">Cross-Language Recall@3</p>
          <p className="mt-1 text-2xl font-bold text-[#2563EB]">
            {(actualResults.crossLanguageRetrieval.recallAt3 * 100).toFixed(1)}%
          </p>
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            {actualResults.crossLanguageRetrieval.hits}/{actualResults.crossLanguageRetrieval.total} (self-matches excluded)
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-4">
          <p className="text-xs text-[#64748B]">Duplicate F1 ({actualResults.duplicateDetection.totalPairs} pairs)</p>
          <p className="mt-1 text-2xl font-bold text-[#0D9488]">
            {actualResults.duplicateDetection.f1}
          </p>
          <p className="text-[11px] text-[#475569] dark:text-slate-400">
            P {actualResults.duplicateDetection.precision} • R {actualResults.duplicateDetection.recall} •{" "}
            {actualResults.apiVerification.averageBatchLatencyMs} ms avg
          </p>
        </div>
      </div>

      {/* Charts: Param 2 vs Keyword & Language-wise Accuracy */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5">
          <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mb-4">
            Department Routing Accuracy: Param 2 vs Keyword (%)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="accuracy" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-5">
          <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mb-4">
            Param 2 Accuracy by Language (%)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={languageChartData}>
                <XAxis dataKey="language" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="accuracy" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Individual 108-Query Prediction Explorer */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Individual Prediction Explorer ({filteredPredictions.length} shown)
            </h3>
            <p className="text-xs text-[#475569] dark:text-slate-300">
              Inspect every query from <code className="font-mono">evaluation/actual_results.json</code>, including the{" "}
              {actualResults.totalQueries - actualResults.departmentClassification.correctCount} incorrect edge cases.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: "all", label: `All (${actualResults.totalQueries})` },
                {
                  key: "correct",
                  label: `Correct (${actualResults.departmentClassification.correctCount})`,
                },
                {
                  key: "incorrect",
                  label: `Incorrect (${actualResults.totalQueries - actualResults.departmentClassification.correctCount})`,
                },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={() => setPredFilter(btn.key)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer",
                  predFilter === btn.key
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#E2E8F0] dark:border-[#1E324D]"
                )}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={predSearch}
            onChange={(e) => setPredSearch(e.target.value)}
            placeholder="Filter predictions by query text or department..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="max-h-80 overflow-y-auto rounded-xl border border-[#E2E8F0] dark:border-[#1E324D]">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-[#F8FAFC] dark:bg-[#0B1626] border-b border-[#E2E8F0] dark:border-[#1E324D]">
              <tr>
                <th className="p-3 font-semibold">ID</th>
                <th className="p-3 font-semibold">Query</th>
                <th className="p-3 font-semibold">Expected</th>
                <th className="p-3 font-semibold">Param 2</th>
                <th className="p-3 font-semibold">Keyword</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#1E324D]">
              {filteredPredictions.slice(0, 50).map((p) => (
                <tr key={p.queryId}>
                  <td className="p-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                    {p.queryId}
                  </td>
                  <td className="p-3 max-w-[260px] text-[#0B1F3A] dark:text-white">
                    {p.originalQuery}
                  </td>
                  <td className="p-3 text-[#475569] dark:text-slate-300">
                    {p.expectedDepartment}
                  </td>
                  <td className="p-3">
                    <Badge variant={p.correct ? "emerald" : "saffron"}>
                      {p.predictedDepartment} ({p.similarity})
                    </Badge>
                  </td>
                  <td className="p-3 text-[#64748B]">
                    {p.keywordBaselinePrediction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Methodology & Limitations */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-2 text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
        <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
          Methodology, Thresholds &amp; Known Limitations
        </h3>
        <p>
          <strong>Cross-Language Recall@3:</strong> For each query, cosine similarity is computed against all other-language queries in the 108-query pool (explicitly excluding same-language self-matches). A hit is recorded if at least one top-3 retrieved report belongs to the same scenario group.
        </p>
        <p>
          <strong>Threshold Distinction:</strong> The application&apos;s pgvector RPC (<code className="font-mono">match_candidate_incidents</code>) uses a <code className="font-mono">0.72</code> candidate pre-filter, followed by <code className="font-mono">shouldSuggestDuplicate()</code> enforcing the <code className="font-mono">0.78</code> semantic threshold evaluated in the 24-pair benchmark alongside geographic and temporal signals.
        </p>
        <p>
          <strong>Limitations:</strong> Benchmark queries are authored in English, Hindi, and Marathi; code-mixed Romanized input and additional scheduled Indian languages require further live evaluation.
        </p>
      </div>

      {/* Live Semantic Testing Section */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {status?.configured ? (
              <CheckCircle2 className="h-5 w-5 text-[#059669]" />
            ) : (
              <ServerOff className="h-5 w-5 text-[#F59E0B]" />
            )}
            <div>
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Live Param 2 Semantic Testing (Authenticated)
              </h3>
              <p className="text-xs text-[#475569] dark:text-slate-300">
                {status === null
                  ? "Checking server-side configuration..."
                  : status.configured
                    ? `Live API active (${status.model}, ${actualResults.dimension}d default)`
                    : status.reason}
              </p>
            </div>
          </div>
          <Badge variant={status?.configured ? "emerald" : "demo"}>
            {status?.configured ? "Live Mode" : "Recorded Replay Only"}
          </Badge>
        </div>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3 space-y-1.5">
              <Label htmlFor="eval-desc">Multilingual Complaint Text</Label>
              <Input
                id="eval-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="eval-dim">Dimension</Label>
              <select
                id="eval-dim"
                value={dimension}
                onChange={(e) => setDimension(Number(e.target.value))}
                className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm"
              >
                {[2048, 1024, 512, 256].map((d) => (
                  <option key={d} value={d}>
                    {d} dims
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            <span>Run Live Param 2 Routing</span>
          </Button>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {result && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                  <Cpu className="h-4 w-4 text-[#2563EB]" />
                  Primary Department: {result.recommendation.primaryDepartment}
                </span>
                <Badge variant="emerald">
                  {result.latencyMs} ms • {result.dimension}d (Live)
                </Badge>
              </div>
              <p className="text-[#475569] dark:text-slate-300">
                {result.recommendation.rationale}
              </p>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
