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

type OrderFiltersProps = {
  query: string;
  status: string;
  paymentStatus: string;
  cancellationStatus: string;
};

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
];
const paymentStatuses = ["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED"];
const cancellationStatuses = ["REQUESTED", "APPROVED", "REJECTED", "NONE"];

export function OrderFilters({
  query: initialQuery,
  status: initialStatus,
  paymentStatus: initialPaymentStatus,
  cancellationStatus: initialCancellationStatus,
}: OrderFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState(initialStatus);
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus);
  const [cancellationStatus, setCancellationStatus] = useState(
    initialCancellationStatus,
  );
  const lastApplied = useRef(
    JSON.stringify([
      initialQuery.trim(),
      initialStatus,
      initialPaymentStatus,
      initialCancellationStatus,
    ]),
  );
  const hasActiveFilters =
    query.trim() !== "" ||
    status !== "all" ||
    paymentStatus !== "all" ||
    cancellationStatus !== "all";

  useEffect(() => {
    const normalizedQuery = query.trim();
    const filterKey = JSON.stringify([
      normalizedQuery,
      status,
      paymentStatus,
      cancellationStatus,
    ]);
    if (filterKey === lastApplied.current) return;

    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (normalizedQuery) params.set("q", normalizedQuery);
      if (status !== "all") params.set("status", status);
      if (paymentStatus !== "all") {
        params.set("paymentStatus", paymentStatus);
      }
      if (cancellationStatus !== "all") {
        params.set("cancellationStatus", cancellationStatus);
      }

      lastApplied.current = filterKey;
      const search = params.toString();
      router.replace(search ? `/admin/orders?${search}` : "/admin/orders", {
        scroll: false,
      });
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [cancellationStatus, paymentStatus, query, router, status]);

  return (
    <div className="grid gap-2 sm:grid-cols-[minmax(14rem,1fr)_10rem_10rem_11rem_auto]">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Order number, customer, phone"
          className="pl-9"
          aria-label="Search orders"
        />
      </div>
      <Select
        value={status}
        onValueChange={(value) => setStatus(value ?? "all")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All order statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All statuses</SelectItem>
          {orderStatuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={paymentStatus}
        onValueChange={(value) => setPaymentStatus(value ?? "all")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All payment statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All payments</SelectItem>
          {paymentStatuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={cancellationStatus}
        onValueChange={(value) => setCancellationStatus(value ?? "all")}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="All cancellations" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All cancellations</SelectItem>
          {cancellationStatuses.map((value) => (
            <SelectItem key={value} value={value}>
              {value === "NONE" ? "No request" : value}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        type="button"
        variant="outline"
        disabled={!hasActiveFilters}
        onClick={() => {
          setQuery("");
          setStatus("all");
          setPaymentStatus("all");
          setCancellationStatus("all");
        }}
      >
        <RotateCcw className="size-3.5" />
        Clear filters
      </Button>
    </div>
  );
}
