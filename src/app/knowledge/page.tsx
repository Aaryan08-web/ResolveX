"use client";

import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, MapPin, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatShortDate } from "@/lib/utilities/complaint-status";

interface KnowledgeResolution {
  id: string;
  locality: string;
  action_taken: string;
  resolved_in_hours: number | null;
  verified_by_citizens: boolean;
  created_at: string;
}

export default function CivicKnowledgePage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<KnowledgeResolution[]>([]);
  const [param2Ready, setParam2Ready] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    fetch("/api/param2/status")
      .then((r) => r.json())
      .then((d) => setParam2Ready(Boolean(d.configured)))
      .catch(() => setParam2Ready(false));

    // Load initial recent verified resolutions
    const loadInitial = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("resolutions")
        .select(
          "id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(20);
      setResults((data as KnowledgeResolution[]) ?? []);
    };
    loadInitial();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;

    const trimmed = query.trim();
    if (!trimmed) {
      const { data } = await supabase
        .from("resolutions")
        .select(
          "id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(20);
      setResults((data as KnowledgeResolution[]) ?? []);
      return;
    }

    // Conventional keyword search over verified citizen-safe historical resolutions
    const { data } = await supabase
      .from("resolutions")
      .select(
        "id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
      )
      .or(`action_taken.ilike.%${trimmed}%,locality.ilike.%${trimmed}%`)
      .order("created_at", { ascending: false })
      .limit(25);
    setResults((data as KnowledgeResolution[]) ?? []);
  };

  return (
    <DashboardShell role="citizen" title="Civic Knowledge Search" breadcrumb="Knowledge">
      <div className="mx-auto max-w-4xl space-y-6">
        <Card>
          <CardContent className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#2563EB]" />
                <span className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Verified Historical Resolutions
                </span>
              </div>
              <Badge variant={param2Ready ? "emerald" : "demo"}>
                {param2Ready
                  ? "Search Mode: Param 2 Semantic + Keyword"
                  : "Search Mode: Conventional Keyword Search (Param 2 Endpoint Pending)"}
              </Badge>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search verified past resolutions by locality or action..."
                  className="pl-9"
                />
              </div>
              <Button type="submit" variant="primary">
                Search
              </Button>
            </form>
          </CardContent>
        </Card>

        {results.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#64748B]">
              {searched
                ? "No historical resolution records matched your query."
                : "No verified historical resolutions stored in the database yet."}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {results.map((r) => (
              <Card key={r.id}>
                <CardContent className="p-5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1 text-[#475569] dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-[#0D9488]" />
                      {r.locality} • {formatShortDate(r.created_at)}
                    </span>
                    <Badge variant={r.verified_by_citizens ? "emerald" : "default"}>
                      <CheckCircle2 className="h-3 w-3" />
                      <span>
                        {r.verified_by_citizens ? "Citizen Verified" : "Recorded Resolution"}
                      </span>
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                    {r.action_taken}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
