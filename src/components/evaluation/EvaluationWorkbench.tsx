"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Loader2,
  Play,
  ServerOff,
} from "lucide-react";
import actualResults from "@/../evaluation/actual_results.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Param2StatusResponse {
  configured: boolean;
  mode: "live" | "demonstration";
  model?: string;
  reason?: string;
  missingKeys?: string[];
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
    rankedDepartments: Array<{ department: string; similarity: number }>;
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
        setError(data.error || `Request failed with status ${res.status}`);
      } else {
        setResult(data as AnalyzeResponse);
      }
    } catch {
      setError("Network error while calling /api/intelligence/analyze.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Service Status Card */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {status?.configured ? (
              <CheckCircle2 className="h-5 w-5 text-[#059669]" />
            ) : (
              <ServerOff className="h-5 w-5 text-[#F59E0B]" />
            )}
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                BharatGen Param 2 Embedding 1B Service Status
              </h2>
              <p className="text-xs text-[#475569] dark:text-slate-300">
                {status === null
                  ? "Checking server-side configuration..."
                  : status.configured
                    ? `Live mode active (Model: ${status.model})`
                    : status.reason}
              </p>
            </div>
          </div>
          <Badge variant={status?.configured ? "emerald" : "demo"}>
            {status?.configured ? "Live Mode Ready" : "Awaiting Endpoint Config"}
          </Badge>
        </div>
      </div>

      {/* Live Routing & Embedding Test Form */}
      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-[#2563EB]" />
          <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            Department Routing &amp; Embedding Workbench
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-3 space-y-1.5">
            <Label htmlFor="eval-desc">Multilingual Complaint Text</Label>
            <Input
              id="eval-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter complaint in English, Hindi, or Marathi..."
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="eval-dim">Dimension</Label>
            <select
              id="eval-dim"
              value={dimension}
              onChange={(e) => setDimension(Number(e.target.value))}
              className="flex h-11 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-sm text-[#0F172A] dark:text-white"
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
          <span>Run Param 2 Routing Analysis</span>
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
              <span className="font-bold text-sm text-[#0B1F3A] dark:text-white">
                Primary Department: {result.recommendation.primaryDepartment}
              </span>
              <Badge variant="emerald">
                {result.latencyMs} ms • {result.dimension}d
              </Badge>
            </div>
            {result.recommendation.secondaryDepartment && (
              <p className="text-[#475569] dark:text-slate-300">
                Secondary Suggestion: {result.recommendation.secondaryDepartment}
              </p>
            )}
            <p className="text-[#475569] dark:text-slate-300">
              {result.recommendation.rationale}
            </p>
          </div>
        )}
      </form>

      {/* Measured Live Benchmark Summary */}
      <div className="rounded-2xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            Measured 108-Query Live Benchmark ({actualResults.model}, {actualResults.dimension}d)
          </h3>
          <Badge variant="emerald">HTTP {actualResults.apiVerification.complaintsBatchHttpStatus} Verified</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 space-y-2">
            <p className="font-semibold text-[#0B1F3A] dark:text-white">
              Department Classification ({actualResults.totalQueries} queries)
            </p>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Param 2 Overall</span>
              <span className="font-mono font-bold text-[#059669]">
                {(actualResults.departmentClassification.overallAccuracy * 100).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">EN / HI / MR</span>
              <span className="font-mono font-semibold text-[#0B1F3A] dark:text-white">
                {(actualResults.departmentClassification.byLanguage.english * 100).toFixed(1)}% /{" "}
                {(actualResults.departmentClassification.byLanguage.hindi * 100).toFixed(1)}% /{" "}
                {(actualResults.departmentClassification.byLanguage.marathi * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Keyword Baseline</span>
              <span className="font-mono font-semibold text-[#64748B]">
                {(actualResults.departmentClassification.keywordBaselineAccuracy * 100).toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 space-y-2">
            <p className="font-semibold text-[#0B1F3A] dark:text-white">
              Cross-Language Retrieval &amp; Latency
            </p>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Recall@3 (EN/HI/MR)</span>
              <span className="font-mono font-bold text-[#059669]">
                {(actualResults.crossLanguageRetrieval.recallAt3 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Avg Batch Latency</span>
              <span className="font-mono font-semibold text-[#2563EB]">
                {actualResults.apiVerification.averageBatchLatencyMs} ms
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] p-4 space-y-2">
            <p className="font-semibold text-[#0B1F3A] dark:text-white">
              Duplicate Detection ({actualResults.duplicateDetection.totalPairs} pairs)
            </p>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">Precision / Recall</span>
              <span className="font-mono font-bold text-[#059669]">
                {actualResults.duplicateDetection.precision} / {actualResults.duplicateDetection.recall}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#475569] dark:text-slate-300">F1 Score</span>
              <span className="font-mono font-bold text-[#2563EB]">
                {actualResults.duplicateDetection.f1}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
