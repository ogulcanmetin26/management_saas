import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SutVerimGrafik } from "@/components/raporlar/sutverim-grafik";
import { SuruDurumGrafik } from "@/components/raporlar/suru-durum-grafik";
import { IrkDagilimGrafik } from "@/components/raporlar/irk-dagilim-grafik";
import { SaglikMaliyetGrafik } from "@/components/raporlar/saglik-maliyet-grafik";
import { Milk, TrendingUp, Activity, DollarSign } from "lucide-react";

export const metadata: Metadata = { title: "Raporlar" };

function tarihEtiket(tarih: Date): string {
  return `${tarih.getDate().toString().padStart(2, "0")}/${(tarih.getMonth() + 1).toString().padStart(2, "0")}`;
}

function ayEtiket(tarih: Date): string {
  const aylar = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  return `${aylar[tarih.getMonth()]} ${tarih.getFullYear().toString().slice(2)}`;
}

export default async function RaporlarSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bugun = new Date();
  bugun.setHours(23, 59, 59, 999);
  const otuzGunOnce = new Date();
  otuzGunOnce.setDate(otuzGunOnce.getDate() - 29);
  otuzGunOnce.setHours(0, 0, 0, 0);

  const altıAyOnce = new Date();
  altıAyOnce.setMonth(altıAyOnce.getMonth() - 5);
  altıAyOnce.setDate(1);
  altıAyOnce.setHours(0, 0, 0, 0);

  const [
    sagimKayitlari30gun,
    hayvanDurumlari,
    hayvanIrklar,
    saglikMaliyetleri,
    sagimOzet,
    hayvanSayisi,
  ] = await Promise.all([
    db.sagimKaydi.findMany({
      where: { isletmeId, sagimTarihi: { gte: otuzGunOnce, lte: bugun } },
      select: { sagimTarihi: true, miktarKg: true },
      orderBy: { sagimTarihi: "asc" },
    }),
    db.hayvan.groupBy({
      by: ["durum"],
      where: { isletmeId, aktif: true },
      _count: { id: true },
    }),
    db.hayvan.groupBy({
      by: ["irk"],
      where: { isletmeId, aktif: true, irk: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 8,
    }),
    db.saglikKaydi.findMany({
      where: { isletmeId, kayitTarihi: { gte: altıAyOnce }, maliyet: { not: null } },
      select: { kayitTarihi: true, maliyet: true },
    }),
    db.sagimKaydi.aggregate({
      where: { isletmeId, sagimTarihi: { gte: otuzGunOnce, lte: bugun } },
      _sum: { miktarKg: true },
      _avg: { miktarKg: true },
      _count: { id: true },
    }),
    db.hayvan.count({ where: { isletmeId, aktif: true } }),
  ]);

  // 30 günlük sağım verisi — her gün için toplam
  const gunlukMap = new Map<string, number>();
  for (let i = 0; i < 30; i++) {
    const g = new Date(otuzGunOnce);
    g.setDate(g.getDate() + i);
    gunlukMap.set(tarihEtiket(g), 0);
  }
  for (const k of sagimKayitlari30gun) {
    const et = tarihEtiket(new Date(k.sagimTarihi));
    gunlukMap.set(et, (gunlukMap.get(et) ?? 0) + Number(k.miktarKg));
  }
  const sutVerimVeri = Array.from(gunlukMap.entries()).map(([tarih, kg]) => ({ tarih, kg }));

  // Sürü durumu
  const suruDurum = hayvanDurumlari
    .map((d) => ({ durum: d.durum, sayi: d._count.id }))
    .sort((a, b) => b.sayi - a.sayi);

  // Irk dağılımı
  const irkDagilim = hayvanIrklar.map((h) => ({ irk: h.irk ?? "Diğer", sayi: h._count.id }));

  // 6 aylık sağlık maliyeti
  const aylikMaliyet = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const ay = new Date();
    ay.setMonth(ay.getMonth() - i);
    aylikMaliyet.set(ayEtiket(ay), 0);
  }
  for (const k of saglikMaliyetleri) {
    const et = ayEtiket(new Date(k.kayitTarihi));
    if (aylikMaliyet.has(et)) {
      aylikMaliyet.set(et, (aylikMaliyet.get(et) ?? 0) + Number(k.maliyet));
    }
  }
  const saglikMaliyetVeri = Array.from(aylikMaliyet.entries()).map(([ay, maliyet]) => ({ ay, maliyet }));

  const toplamSut30 = Number(sagimOzet._sum.miktarKg ?? 0);
  const ortalamaSut = toplamSut30 > 0 && sagimOzet._count.id > 0
    ? toplamSut30 / sagimOzet._count.id
    : 0;
  const toplamSaglikMaliyet = saglikMaliyetleri.reduce((acc, k) => acc + Number(k.maliyet), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Raporlar" description="Sürü performans analizi ve istatistikler" />

      {/* KPI Özet */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Milk className="h-3.5 w-3.5" />30 Gün Süt
            </div>
            <div className="text-xl font-bold">{toplamSut30.toFixed(0)} kg</div>
            <div className="text-xs text-muted-foreground">{sagimOzet._count.id} sağım</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <TrendingUp className="h-3.5 w-3.5" />Ort. Sağım
            </div>
            <div className="text-xl font-bold">{ortalamaSut.toFixed(1)} kg</div>
            <div className="text-xs text-muted-foreground">sağım başına</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Activity className="h-3.5 w-3.5" />Aktif Hayvan
            </div>
            <div className="text-xl font-bold">{hayvanSayisi}</div>
            <div className="text-xs text-muted-foreground">toplam sürü</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <DollarSign className="h-3.5 w-3.5" />Sağlık Maliyeti
            </div>
            <div className="text-xl font-bold">₺{toplamSaglikMaliyet.toFixed(0)}</div>
            <div className="text-xs text-muted-foreground">son 6 ay</div>
          </CardContent>
        </Card>
      </div>

      {/* Grafikler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Milk className="h-4 w-4" />Son 30 Günlük Süt Verimi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SutVerimGrafik veri={sutVerimVeri} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />Sürü Durum Dağılımı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SuruDurumGrafik veri={suruDurum} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Irk Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <IrkDagilimGrafik veri={irkDagilim} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <DollarSign className="h-4 w-4" />Aylık Sağlık Maliyeti (₺)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SaglikMaliyetGrafik veri={saglikMaliyetVeri} />
          </CardContent>
        </Card>
      </div>

      {/* Sürü özet tablosu */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Sürü Özeti</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium text-muted-foreground">Durum</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Hayvan</th>
                  <th className="text-right py-2 font-medium text-muted-foreground">Oran</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {suruDurum.map((d) => (
                  <tr key={d.durum}>
                    <td className="py-2 capitalize">{d.durum.replace(/_/g, " ")}</td>
                    <td className="py-2 text-right font-medium">{d.sayi}</td>
                    <td className="py-2 text-right text-muted-foreground">
                      {hayvanSayisi > 0 ? `%${((d.sayi / hayvanSayisi) * 100).toFixed(1)}` : "—"}
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold border-t">
                  <td className="py-2">Toplam</td>
                  <td className="py-2 text-right">{hayvanSayisi}</td>
                  <td className="py-2 text-right">%100</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
