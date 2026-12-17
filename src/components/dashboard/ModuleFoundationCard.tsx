import Link from "next/link";
import { ArrowRight, Lock, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface ModuleFoundationCardProps {
  phase: string;
  title: string;
  description: string;
  plannedCapabilities: string[];
  protectedRoute?: boolean;
}

export function ModuleFoundationCard({
  phase,
  title,
  description,
  plannedCapabilities,
  protectedRoute = false,
}: ModuleFoundationCardProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Badge variant="primary">
              <Wrench className="h-3 w-3" />
              <span>Scheduled for {phase}</span>
            </Badge>
            {protectedRoute && (
              <Badge variant="saffron">
                <Lock className="h-3 w-3" />
                <span>Protected Role Route</span>
              </Badge>
            )}
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
              Architectural Scope
            </p>
            <ul className="space-y-2 text-sm text-[#0F172A] dark:text-slate-200">
              {plannedCapabilities.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2563EB]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-[#64748B] dark:text-slate-400">
            In Phase 1, this route provides the authenticated shell without fabricated records or unconfigured backend queries.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/demo">
              <Button variant="primary" size="sm">
                Explore Illustrative Demo
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="sm">
                Return to Landing Page
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
