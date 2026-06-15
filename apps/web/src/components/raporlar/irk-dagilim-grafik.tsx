"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

interface Veri { irk: string; sayi: number }

const RENKLER = ["#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316", "#ec4899"];

export function IrkDagilimGrafik({ veri }: { veri: Veri[] }) {
  if (veri.length === 0) return <p className="text-sm text-muted-foreground py-8 text-center">Veri yok</p>;

  const toplam = veri.reduce((acc, v) => acc + v.sayi, 0);

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={veri}
          dataKey="sayi"
          nameKey="irk"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label={({ cx, cy, midAngle = 0, innerRadius, outerRadius, index }) => {
            const RADIAN = Math.PI / 180;
            const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
            const x = cx + radius * Math.cos(-midAngle * RADIAN);
            const y = cy + radius * Math.sin(-midAngle * RADIAN);
            const item = veri[index];
            if (!item || item.sayi / toplam < 0.05) return null;
            return (
              <text x={x} y={y} fill="currentColor" textAnchor={x > cx ? "start" : "end"} dominantBaseline="central" fontSize={11}>
                {item.irk}
              </text>
            );
          }}
        >
          {veri.map((_, i) => (
            <Cell key={i} fill={RENKLER[i % RENKLER.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(v) => [Number(v ?? 0), "Hayvan"]}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
