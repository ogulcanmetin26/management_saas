"use client";

import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";

interface Veri { model: string; ort: number }

export function ModelSkorGrafik({ veri }: { veri: Veri[] }) {
  if (veri.length === 0) return (
    <p className="text-sm text-muted-foreground py-8 text-center">Henüz analiz çalıştırılmadı</p>
  );

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={veri}>
        <PolarGrid />
        <PolarAngleAxis dataKey="model" tick={{ fontSize: 11 }} />
        <Radar
          dataKey="ort"
          stroke="oklch(0.527 0.154 150.069)"
          fill="oklch(0.527 0.154 150.069)"
          fillOpacity={0.25}
        />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(v) => [`%${(Number(v ?? 0) * 100).toFixed(0)}`, "Ort. Risk"]}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
