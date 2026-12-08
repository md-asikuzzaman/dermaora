"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CustomerFilters({ query: initialQuery }: { query: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const lastApplied = useRef(initialQuery.trim());

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery === lastApplied.current) return;

    const timeout = window.setTimeout(() => {
      lastApplied.current = normalizedQuery;
      const params = new URLSearchParams();
      if (normalizedQuery) params.set("q", normalizedQuery);
      const search = params.toString();
      router.replace(
        search ? `/admin/customers?${search}` : "/admin/customers",
        { scroll: false },
      );
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [query, router]);

  return (
    <div className="grid max-w-lg gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name or email"
          className="pl-9"
          aria-label="Search customers by name or email"
        />
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={!query.trim()}
        onClick={() => setQuery("")}
      >
        <RotateCcw className="size-3.5" />
        Clear filters
      </Button>
    </div>
  );
}
