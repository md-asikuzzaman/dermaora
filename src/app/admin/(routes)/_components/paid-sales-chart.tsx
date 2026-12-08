"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { ChartConfig } from "@/components/ui/chart";

type PaidSalesChartProps = {
  data: { label: string; total: number }[];
};

const chartConfig = {
  total: {
    label: "Paid sales",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const currency = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

const compactCurrency = new Intl.NumberFormat("en-BD", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function PaidSalesChart({ data }: PaidSalesChartProps) {
  const gradientId = `sales-gradient-${useId().replaceAll(":", "")}`;

  if (!data.length) {
    return (
      <div className="flex h-52 w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        No sales data available
      </div>
    );
  }

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-52 w-full">
      <AreaChart
        accessibilityLayer
        data={data}
        margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="var(--color-total)"
              stopOpacity={0.24}
            />
            <stop
              offset="60%"
              stopColor="var(--color-total)"
              stopOpacity={0.08}
            />
            <stop
              offset="100%"
              stopColor="var(--color-total)"
              stopOpacity={0}
            />
          </linearGradient>
        </defs>

        <CartesianGrid
          vertical={false}
          stroke="var(--border)"
          strokeDasharray="3 5"
          opacity={0.5}
        />

        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={24}
          tick={{
            fill: "var(--muted-foreground)",
            fontSize: 11,
          }}
        />

        <YAxis
          width={56}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickCount={5}
          tick={{
            fill: "var(--muted-foreground)",
            fontSize: 11,
          }}
          tickFormatter={(value) => `৳${compactCurrency.format(Number(value))}`}
        />

        <ChartTooltip
          cursor={{
            stroke: "var(--muted-foreground)",
            strokeWidth: 1,
            strokeDasharray: "4 4",
          }}
          content={
            <ChartTooltipContent
              indicator="dot"
              formatter={(value) => (
                <span className="font-semibold tabular-nums">
                  {currency.format(Number(value))}
                </span>
              )}
            />
          }
        />

        <Area
          type="monotone"
          dataKey="total"
          stroke="var(--color-total)"
          strokeWidth={2.5}
          strokeLinecap="round"
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={{
            r: 5,
            fill: "var(--color-total)",
            stroke: "var(--background)",
            strokeWidth: 3,
          }}
          animationDuration={800}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ChartContainer>
  );
}
