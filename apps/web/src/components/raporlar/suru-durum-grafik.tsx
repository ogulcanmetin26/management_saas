"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { HAYVAN_DURUM_LABEL } from "@/lib/constants";

interface Veri { durum: string; sayi: number }

const RENKLER: Record<string, string> = {
  aktif: "#22c55e", gebe: "#3b82f6", kuruda: "#eab308",
  hasta: "#ef4444", pasif: "#94a3b8", satildi: "#64748b", oldu: "#475569",
};

export function SuruDurumGrafik({ veri }: { veri: Veri[] }) {
  if (veri.length === 0) return <p className="text-sm text-muted-foreground py-8 text-center">Veri yok</p>;

  const etiketli = veri.map((v) => ({ ...v, label: HAYVAN_DURUM_LABEL[v.durum] ?? v.durum }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={etiketli} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <XAxis dataKey="label" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8 }}
          formatter={(v) => [Number(v ?? 0), "Hayvan"]}
        />
        <Bar dataKey="sayi" radius={[4, 4, 0, 0]}>
          {etiketli.map((e) => (
            <Cell key={e.durum} fill={RENKLER[e.durum] ?? "#94a3b8"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
