"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, Sparkles } from "lucide-react";
import { CIVIC_DEPARTMENTS } from "@/lib/intelligence/department-routing";
import { cn } from "@/lib/utilities/cn";

interface SearchableCategoryDropdownProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchableCategoryDropdown({
  id = "rep-cat",
  value,
  onChange,
}: SearchableCategoryDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CIVIC_DEPARTMENTS;
    return CIVIC_DEPARTMENTS.filter((d) => d.toLowerCase().includes(q));
  }, [query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0B1626] px-3 text-left text-sm text-[#0F172A] dark:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        <span className="flex items-center gap-2 truncate">
          {!value && <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />}
          <span className="truncate">
            {value || "Auto-detect using Param 2"}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={id}
          className="absolute z-40 mt-1.5 w-full rounded-xl border border-[#E2E8F0] dark:border-[#1E324D] bg-white dark:bg-[#0F1D30] p-2 shadow-lg"
        >
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search civic categories..."
              aria-label="Search categories"
              className="h-8 w-full rounded-lg border border-[#E2E8F0] dark:border-[#1E324D] bg-[#F8FAFC] dark:bg-[#0B1626] pl-8 pr-2.5 text-xs text-[#0F172A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="max-h-56 overflow-y-auto space-y-0.5">
            <button
              type="button"
              role="option"
              aria-selected={value === ""}
              onClick={() => {
                onChange("");
                setOpen(false);
                setQuery("");
              }}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                value === ""
                  ? "bg-blue-50 dark:bg-blue-950/60 font-semibold text-[#1D4ED8] dark:text-blue-300"
                  : "text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
              )}
            >
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                Auto-detect using Param 2 (default)
              </span>
              {value === "" && <Check className="h-3.5 w-3.5" />}
            </button>

            {filtered.map((dept) => {
              const selected = value === dept;
              return (
                <button
                  key={dept}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(dept);
                    setOpen(false);
                    setQuery("");
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                    selected
                      ? "bg-blue-50 dark:bg-blue-950/60 font-semibold text-[#1D4ED8] dark:text-blue-300"
                      : "text-[#0F172A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#15253C]"
                  )}
                >
                  <span>{dept}</span>
                  {selected && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}

            {filtered.length === 0 && (
              <p className="px-2.5 py-2 text-xs text-[#64748B]">
                No matching categories.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
