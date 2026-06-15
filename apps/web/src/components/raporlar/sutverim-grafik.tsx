"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

interface Veri { tarih: string; kg: number }

export function SutVerimGrafik({ veri }: { veri: Veri[] }) {
  if (veri.length === 0) return <p className="text-sm text-muted-foreground py-8 text-center">Veri yok</p>;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={veri} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis dataKey="tarih" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(v) => [`${Number(v ?? 0).toFixed(1)} kg`, "Toplam Süt"]}
        />
        <Line type="monotone" dataKey="kg" stroke="oklch(0.527 0.154 150.069)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
