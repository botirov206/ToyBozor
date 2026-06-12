"use client";

import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";

interface HallStatusPieChartProps {
  pending: number;
  approved: number;
  rejected: number;
  title?: string;
}

const COLORS = ["#f59e0b", "#22c55e", "#ef4444"];

export default function HallStatusPieChart({ pending, approved, rejected, title }: HallStatusPieChartProps) {
  const data = [
    { name: "Tasdiqlanmagan", value: pending },
    { name: "Tasdiqlangan", value: approved },
    { name: "Rad etilgan", value: rejected },
  ].filter((d) => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Ma'lumot yo'q</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      {title && <h3 className="text-sm font-medium text-gray-700 mb-4">{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius={50}
            outerRadius={75}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
