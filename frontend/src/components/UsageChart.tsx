"use client"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { UsageDay } from "@/lib/types"

// Questions asked per day over the last 7 days (one series, so no legend)
export default function UsageChart({ data }: { data: UsageDay[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="name" stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={6} />
        <YAxis allowDecimals={false} stroke="var(--muted-foreground)" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.6 }}
          formatter={(value) => [value, "Questions"]}
          contentStyle={{
            backgroundColor: "var(--popover)",
            borderColor: "var(--border)",
            borderRadius: 8,
            color: "var(--popover-foreground)",
            fontSize: 12,
          }}
          labelStyle={{ color: "var(--muted-foreground)" }}
        />
        <Bar dataKey="queries" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  )
}
