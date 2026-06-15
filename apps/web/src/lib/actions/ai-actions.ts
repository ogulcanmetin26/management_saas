"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";

// Model bazlı risk hesaplaması — gerçek AI servis yerine demo mantığı
function mastitisskoru(scc: number | null): number {
  if (!scc) return 0.15 + Math.random() * 0.2;
  if (scc > 800000) return 0.85 + Math.random() * 0.1;
  if (scc > 400000) return 0.55 + Math.random() * 0.2;
  if (scc > 200000) return 0.3 + Math.random() * 0.15;
  return 0.05 + Math.random() * 0.15;
}

function kizginlikSkoru(hayvan: { durum: string; cinsiyet: string }): number {
  if (hayvan.cinsiyet !== "disi" || hayvan.durum === "gebe") return 0.05;
  return 0.1 + Math.random() * 0.6;
}

function verimAnomaliSkoru(sonSagimlar: number[]): number {
  if (sonSagimlar.length < 3) return 0.1 + Math.random() * 0.2;
  const ort = sonSagimlar.reduce((a, b) => a + b, 0) / sonSagimlar.length;
  const son = sonSagimlar[0];
  const sapma = Math.abs(son - ort) / (ort || 1);
  return Math.min(0.95, sapma * 1.5 + Math.random() * 0.1);
}

export async function aiAnalizBaslat() {
  const kullanici = await oturumAl();
  const isletmeId = kullanici.isletmeId!;

  const hayvanlar = await db.hayvan.findMany({
    where: { isletmeId, aktif: true, durum: { in: ["aktif", "gebe", "hasta"] } },
    include: {
      sagimKayitlari: {
        orderBy: { sagimTarihi: "desc" },
        take: 7,
        select: { miktarKg: true, somatikHucre: true },
      },
    },
    take: 50,
  });

  const simdi = new Date();
  const yeniTahminler: Array<{
    hayvanId: string;
    isletmeId: string;
    modelAdi: "kizginlik_tespit" | "mastitis_riski" | "verim_anomali";
    skor: number;
    tahminTarihi: Date;
  }> = [];

  for (const h of hayvanlar) {
    const sonScc = h.sagimKayitlari[0]?.somatikHucre ?? null;
    const sagimMiktarlari = h.sagimKayitlari.map((s) => Number(s.miktarKg));

    yeniTahminler.push(
      { hayvanId: h.id, isletmeId, modelAdi: "mastitis_riski", skor: mastitisskoru(sonScc), tahminTarihi: simdi },
      { hayvanId: h.id, isletmeId, modelAdi: "kizginlik_tespit", skor: kizginlikSkoru(h), tahminTarihi: simdi },
      { hayvanId: h.id, isletmeId, modelAdi: "verim_anomali", skor: verimAnomaliSkoru(sagimMiktarlari), tahminTarihi: simdi }
    );
  }

  await db.aiTahmini.createMany({ data: yeniTahminler });

  // Yüksek riskli hayvanlar için uyarı oluştur
  const mastitisTahminleri = yeniTahminler.filter((t) => t.modelAdi === "mastitis_riski" && t.skor > 0.6);
  const kizginlikTahminleri = yeniTahminler.filter((t) => t.modelAdi === "kizginlik_tespit" && t.skor > 0.65);
  const verimTahminleri = yeniTahminler.filter((t) => t.modelAdi === "verim_anomali" && t.skor > 0.5);

  const uyarilar: Array<{
    isletmeId: string;
    hayvanId: string;
    uyariTipi: "hastalik_riski" | "kizginlik" | "dusuk_verim";
    oncelik: "dusuk" | "orta" | "yuksek" | "kritik";
    baslik: string;
    aciklama: string;
    aiSkoru: number;
  }> = [];

  const hayvanMap = new Map(hayvanlar.map((h) => [h.id, h]));

  for (const t of mastitisTahminleri) {
    const h = hayvanMap.get(t.hayvanId);
    if (!h) continue;
    uyarilar.push({
      isletmeId,
      hayvanId: t.hayvanId,
      uyariTipi: "hastalik_riski",
      oncelik: t.skor > 0.8 ? "kritik" : t.skor > 0.7 ? "yuksek" : "orta",
      baslik: `#${h.kupeNo}${h.isim ? ` ${h.isim}` : ""} — Mastitis Riski`,
      aciklama: `AI modeli %${(t.skor * 100).toFixed(0)} mastitis riski tespit etti.`,
      aiSkoru: t.skor,
    });
  }

  for (const t of kizginlikTahminleri) {
    const h = hayvanMap.get(t.hayvanId);
    if (!h) continue;
    uyarilar.push({
      isletmeId,
      hayvanId: t.hayvanId,
      uyariTipi: "kizginlik",
      oncelik: t.skor > 0.8 ? "yuksek" : "orta",
      baslik: `#${h.kupeNo}${h.isim ? ` ${h.isim}` : ""} — Kızgınlık Belirtisi`,
      aciklama: `AI modeli %${(t.skor * 100).toFixed(0)} kızgınlık olasılığı tespit etti.`,
      aiSkoru: t.skor,
    });
  }

  for (const t of verimTahminleri) {
    const h = hayvanMap.get(t.hayvanId);
    if (!h) continue;
    uyarilar.push({
      isletmeId,
      hayvanId: t.hayvanId,
      uyariTipi: "dusuk_verim",
      oncelik: t.skor > 0.75 ? "yuksek" : "dusuk",
      baslik: `#${h.kupeNo}${h.isim ? ` ${h.isim}` : ""} — Verim Anomalisi`,
      aciklama: `AI modeli %${(t.skor * 100).toFixed(0)} verim anomalisi saptadı.`,
      aiSkoru: t.skor,
    });
  }

  if (uyarilar.length > 0) {
    await db.uyari.createMany({ data: uyarilar });
  }

  revalidatePath("/ai-merkezi");
  revalidatePath("/uyarilar");
  revalidatePath("/panel");
}
