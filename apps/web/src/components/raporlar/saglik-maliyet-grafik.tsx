"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Veri { ay: string; maliyet: number }

export function SaglikMaliyetGrafik({ veri }: { veri: Veri[] }) {
  if (veri.length === 0) return <p className="text-sm text-muted-foreground py-8 text-center">Maliyet verisi yok</p>;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={veri} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="ay" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(v) => [`₺${Number(v ?? 0).toFixed(0)}`, "Maliyet"]}
        />
        <Bar dataKey="maliyet" fill="#ef4444" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
