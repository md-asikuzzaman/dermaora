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

type ReviewFiltersProps = {
  query: string;
  rating: string;
  status: string;
};

const ratings = ["5", "4", "3", "2", "1"];

export function ReviewFilters({
  query: initialQuery,
  rating: initialRating,
  status: initialStatus,
}: ReviewFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [rating, setRating] = useState(initialRating);
  const [status, setStatus] = useState(initialStatus);
  const lastApplied = useRef(
    JSON.stringify([initialQuery.trim(), initialRating, initialStatus]),
  );
  const hasActiveFilters =
    query.trim() !== "" || rating !== "all" || status !== "all";

  useEffect(() => {
    const normalizedQuery = query.trim();
    const filterKey = JSON.stringify([normalizedQuery, rating, status]);
    if (filterKey === lastApplied.current) return;

    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (normalizedQuery) params.set("q", normalizedQuery);
      if (rating !== "all") params.set("rating", rating);
      if (status !== "all") params.set("status", status);

      lastApplied.current = filterKey;
      const search = params.toString();
      router.replace(search ? `/admin/reviews?${search}` : "/admin/reviews", {
        scroll: false,
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [query, rating, router, status]);

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(15rem,1fr)_9rem_9rem_auto]">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search reviews, customers, products"
          className="pl-9"
          aria-label="Search reviews"
        />
      </div>
      <Select
        value={rating}
        onValueChange={(value) => setRating(value ?? "all")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All ratings" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All ratings</SelectItem>
          {ratings.map((value) => (
            <SelectItem key={value} value={value}>
              {value} stars
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={status}
        onValueChange={(value) => setStatus(value ?? "all")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All reviews" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All reviews</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="outline"
        disabled={!hasActiveFilters}
        onClick={() => {
          setQuery("");
          setRating("all");
          setStatus("all");
        }}
      >
        <RotateCcw className="size-3.5" />
        Clear filters
      </Button>
    </div>
  );
}
