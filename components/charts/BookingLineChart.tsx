"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BookingLineChartProps {
  data: { date: string; count: number }[];
  title?: string;
}

export default function BookingLineChart({ data, title }: BookingLineChartProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {title && <h3 className="text-sm font-medium text-gray-700 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
            cursor={{ stroke: "#fda4af", strokeWidth: 1 }}
          />
          <Line
            type="monotone"
            dataKey="count"
            stroke="#e11d48"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: "#e11d48" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
