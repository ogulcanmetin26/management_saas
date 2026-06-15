import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { StokKarti } from "@/components/beslenme/stok-karti";
import { YemStokFormu } from "@/components/beslenme/yem-stok-formu";
import { BeslenmeKaydiFormu } from "@/components/beslenme/beslenme-kaydi-formu";
import { tarihFormat } from "@/lib/date-utils";
import { Wheat, AlertTriangle, Scale, TrendingDown } from "lucide-react";

export const metadata: Metadata = { title: "Beslenme Yönetimi" };

export default async function BeslenmeSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const yediGunOnce = new Date();
  yediGunOnce.setDate(yediGunOnce.getDate() - 7);

  const otuzGunOnce = new Date();
  otuzGunOnce.setDate(otuzGunOnce.getDate() - 30);

  const [yemler, bolmeler, sonKayitlar, haftalikTuketim] = await Promise.all([
    db.yemStogu.findMany({
      where: { isletmeId, aktif: true },
      orderBy: { yemAdi: "asc" },
    }),
    db.bolme.findMany({
      where: { isletmeId, aktif: true },
      orderBy: { ad: "asc" },
      select: { id: true, ad: true },
    }),
    db.beslenmeKaydi.findMany({
      where: { isletmeId, kayitTarihi: { gte: otuzGunOnce } },
      include: {
        yem: { select: { yemAdi: true, yemTipi: true } },
        bolme: { select: { ad: true } },
        kaydeden: { select: { ad: true, soyad: true } },
      },
      orderBy: { kayitTarihi: "desc" },
      take: 50,
    }),
    db.beslenmeKaydi.groupBy({
      by: ["yemId"],
      where: { isletmeId, kayitTarihi: { gte: yediGunOnce } },
      _sum: { miktarKg: true },
    }),
  ]);

  // Haftalık tüketim özeti için yem adlarını eşleştir
  const yemMap = new Map(yemler.map((y) => [y.id, y.yemAdi]));
  const haftalikOzet = haftalikTuketim
    .map((h) => ({
      yemAdi: yemMap.get(h.yemId) ?? "—",
      miktarKg: Number(h._sum.miktarKg ?? 0),
    }))
    .sort((a, b) => b.miktarKg - a.miktarKg);

  const toplamStokKg = yemler.reduce((acc, y) => acc + Number(y.miktarKg), 0);
  const kritikStokSayisi = yemler.filter(
    (y) => y.kritikStokKg !== null && Number(y.miktarKg) <= Number(y.kritikStokKg)
  ).length;
  const haftalikToplamTuketim = haftalikOzet.reduce((acc, h) => acc + h.miktarKg, 0);

  // Yem tipine göre grupla
  const yemlerByTip = yemler.reduce<Record<string, typeof yemler>>(
    (acc, y) => {
      acc[y.yemTipi] = acc[y.yemTipi] ?? [];
      acc[y.yemTipi].push(y);
      return acc;
    },
    {}
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Beslenme Yönetimi"
        description="Yem stoğu ve besleme kayıtları"
      >
        <div className="flex items-center gap-2">
          <BeslenmeKaydiFormu
            yemler={yemler.map((y) => ({ id: y.id, yemAdi: y.yemAdi, miktarKg: Number(y.miktarKg) }))}
            bolmeler={bolmeler}
          />
          <YemStokFormu />
        </div>
      </PageHeader>

      {/* Özet kartlar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Wheat className="h-3.5 w-3.5" />Toplam Stok
            </div>
            <div className="text-xl font-bold">{toplamStokKg.toFixed(0)}</div>
            <div className="text-xs text-muted-foreground">kg ({yemler.length} çeşit)</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <AlertTriangle className={`h-3.5 w-3.5 ${kritikStokSayisi > 0 ? "text-orange-500" : ""}`} />Kritik Stok
            </div>
            <div className={`text-xl font-bold ${kritikStokSayisi > 0 ? "text-orange-600" : ""}`}>
              {kritikStokSayisi}
            </div>
            <div className="text-xs text-muted-foreground">yem çeşidi</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <TrendingDown className="h-3.5 w-3.5 text-blue-500" />7 Günlük Tüketim
            </div>
            <div className="text-xl font-bold">{haftalikToplamTuketim.toFixed(0)}</div>
            <div className="text-xs text-muted-foreground">kg toplam</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Scale className="h-3.5 w-3.5" />Günlük Ort.
            </div>
            <div className="text-xl font-bold">
              {(haftalikToplamTuketim / 7).toFixed(0)}
            </div>
            <div className="text-xs text-muted-foreground">kg/gün</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="stok">
        <TabsList>
          <TabsTrigger value="stok">Yem Stoğu</TabsTrigger>
          <TabsTrigger value="kayitlar">Besleme Kayıtları</TabsTrigger>
          <TabsTrigger value="tuketim">Tüketim Özeti</TabsTrigger>
        </TabsList>

        {/* Yem Stoğu */}
        <TabsContent value="stok" className="mt-4">
          {yemler.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Wheat className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Henüz yem stoğu yok.</p>
                <p className="text-xs text-muted-foreground mt-1">"Yem Ekle" ile stok tanımlayın.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {(["kaba", "kesif", "mineral", "karma"] as const).map((tip) => {
                const grup = yemlerByTip[tip];
                if (!grup?.length) return null;
                const TIP_LABEL: Record<string, string> = {
                  kaba: "Kaba Yem",
                  kesif: "Kesif Yem",
                  mineral: "Mineral",
                  karma: "Karma Yem",
                };
                return (
                  <div key={tip}>
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                      {TIP_LABEL[tip]} ({grup.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {grup.map((y) => (
                        <StokKarti
                          key={y.id}
                          id={y.id}
                          yemAdi={y.yemAdi}
                          yemTipi={y.yemTipi}
                          miktarKg={Number(y.miktarKg)}
                          birimFiyat={y.birimFiyat ? Number(y.birimFiyat) : null}
                          kritikStokKg={y.kritikStokKg ? Number(y.kritikStokKg) : null}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Besleme Kayıtları */}
        <TabsContent value="kayitlar" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Son 30 Günlük Kayıtlar</CardTitle>
            </CardHeader>
            <CardContent>
              {sonKayitlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">Besleme kaydı yok</p>
              ) : (
                <div className="divide-y">
                  {sonKayitlar.map((k) => (
                    <div key={k.id} className="flex items-center justify-between py-2.5 gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium">{k.yem.yemAdi}</span>
                          {k.bolme && (
                            <Badge variant="secondary" className="text-xs">{k.bolme.ad}</Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {tarihFormat(k.kayitTarihi)}
                          {k.kaydeden && ` · ${k.kaydeden.ad} ${k.kaydeden.soyad}`}
                        </div>
                      </div>
                      <span className="text-sm font-bold shrink-0">
                        {Number(k.miktarKg).toFixed(1)} kg
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tüketim Özeti */}
        <TabsContent value="tuketim" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">7 Günlük Yem Tüketimi</CardTitle>
            </CardHeader>
            <CardContent>
              {haftalikOzet.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">Bu hafta besleme kaydı yok</p>
              ) : (
                <div className="space-y-3">
                  {haftalikOzet.map((h) => {
                    const oran = haftalikToplamTuketim > 0 ? (h.miktarKg / haftalikToplamTuketim) * 100 : 0;
                    return (
                      <div key={h.yemAdi} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span>{h.yemAdi}</span>
                          <span className="font-medium">{h.miktarKg.toFixed(0)} kg</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-muted rounded-full h-2">
                            <div
                              className="h-2 rounded-full bg-primary"
                              style={{ width: `${oran}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground w-8 text-right">
                            %{oran.toFixed(0)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
