"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type AutoFilterOption = {
  value: string;
  label: string;
};

export type AutoFilter = {
  name: string;
  label: string;
  value: string;
  options: AutoFilterOption[];
};

type AutoFilterBarProps = {
  path: string;
  search: string;
  searchParam?: string;
  searchPlaceholder: string;
  filters: AutoFilter[];
};

export function AutoFilterBar({
  path,
  search: initialSearch,
  searchParam = "search",
  searchPlaceholder,
  filters: initialFilters,
}: AutoFilterBarProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [filters, setFilters] = useState(initialFilters);
  const routeStateKey = JSON.stringify([
    initialSearch,
    initialFilters.map(({ name, value }) => [name, value]),
  ]);
  const lastRouteState = useRef(routeStateKey);
  const lastApplied = useRef(
    JSON.stringify([
      initialSearch.trim(),
      initialFilters.map(({ name, value }) => [name, value]),
    ]),
  );
  const hasActiveFilters =
    search.trim() !== "" || filters.some(({ value }) => value !== "all");

  useEffect(() => {
    if (routeStateKey === lastRouteState.current) return;

    lastRouteState.current = routeStateKey;
    lastApplied.current = JSON.stringify([
      initialSearch.trim(),
      initialFilters.map(({ name, value }) => [name, value]),
    ]);
    setSearch(initialSearch);
    setFilters(initialFilters);
  }, [initialFilters, initialSearch, routeStateKey]);

  useEffect(() => {
    const normalizedSearch = search.trim();
    const filterKey = JSON.stringify([
      normalizedSearch,
      filters.map(({ name, value }) => [name, value]),
    ]);
    if (filterKey === lastApplied.current) return;

    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (normalizedSearch) params.set(searchParam, normalizedSearch);
      filters.forEach(({ name, value }) => {
        if (value !== "all") params.set(name, value);
      });

      lastApplied.current = filterKey;
      const query = params.toString();
      router.replace(query ? `${path}?${query}` : path, { scroll: false });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [filters, path, router, search, searchParam]);

  const setFilter = (name: string, value: string) => {
    setFilters((current) =>
      current.map((filter) =>
        filter.name === name ? { ...filter, value } : filter,
      ),
    );
  };

  const clearFilters = () => {
    setSearch("");
    setFilters((current) =>
      current.map((filter) => ({ ...filter, value: "all" })),
    );
  };

  return (
    <div className="flex flex-col gap-2 lg:flex-row">
      <div className="relative min-w-48 flex-1">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          className="pl-9"
          aria-label={searchPlaceholder}
        />
      </div>
      {filters.map((filter) => (
        <Select
          key={filter.name}
          value={filter.value}
          onValueChange={(value) => setFilter(filter.name, value ?? "all")}
        >
          <SelectTrigger className="w-full lg:w-40">
            <SelectValue placeholder={filter.label} />
          </SelectTrigger>
          <SelectContent>
            {filter.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={!hasActiveFilters}
        onClick={clearFilters}
      >
        <RotateCcw className="size-3.5" />
        Clear filters
      </Button>
    </div>
  );
}
