import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tarihFormat } from "@/lib/date-utils";
import { AsiPlanFormu } from "@/components/saglik/asi-plan-formu";
import { AsiTamamlaButonu } from "@/components/saglik/asi-tamamla-butonu";
import { Stethoscope, Syringe, AlertCircle } from "lucide-react";

export const metadata: Metadata = { title: "Sağlık Yönetimi" };

const KAYIT_TIP_LABEL: Record<string, string> = {
  muayene: "Muayene", asi: "Aşı", ilac: "İlaç",
  ameliyat: "Ameliyat", lab_sonucu: "Lab", gozlem: "Gözlem",
};

const KAYIT_TIP_RENK: Record<string, string> = {
  muayene: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  asi: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  ilac: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  ameliyat: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  lab_sonucu: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  gozlem: "bg-muted text-muted-foreground",
};

export default async function SaglikSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const otuzGunOnce = new Date(bugun);
  otuzGunOnce.setDate(otuzGunOnce.getDate() - 30);
  const yediGunSonra = new Date(bugun);
  yediGunSonra.setDate(yediGunSonra.getDate() + 7);

  const [sonKayitlar, yaklasanAsilar, hastaHayvanlar, aktifHayvanlar] = await Promise.all([
    db.saglikKaydi.findMany({
      where: { isletmeId, kayitTarihi: { gte: otuzGunOnce } },
      include: {
        hayvan: { select: { id: true, kupeNo: true, isim: true } },
        veteriner: { select: { ad: true, soyad: true } },
      },
      orderBy: { kayitTarihi: "desc" },
      take: 50,
    }),
    db.asiTakvim.findMany({
      where: { isletmeId, durum: "planli", planlananTarih: { lte: yediGunSonra } },
      include: { hayvan: { select: { id: true, kupeNo: true, isim: true } } },
      orderBy: { planlananTarih: "asc" },
    }),
    db.hayvan.findMany({
      where: { isletmeId, durum: "hasta", aktif: true },
      select: { id: true, kupeNo: true, isim: true, irk: true },
      orderBy: { kupeNo: "asc" },
    }),
    db.hayvan.findMany({
      where: { isletmeId, aktif: true },
      select: { id: true, kupeNo: true, isim: true },
      orderBy: { kupeNo: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Sağlık Yönetimi" description="Muayene, aşı ve tedavi takibi">
        <AsiPlanFormu hayvanlar={aktifHayvanlar} />
      </PageHeader>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <AlertCircle className="h-3.5 w-3.5 text-red-500" />Hasta
            </div>
            <div className="text-2xl font-bold text-red-600">{hastaHayvanlar.length}</div>
            <div className="text-xs text-muted-foreground">aktif hasta hayvan</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Syringe className="h-3.5 w-3.5 text-orange-500" />Yaklaşan Aşı
            </div>
            <div className="text-2xl font-bold text-orange-600">{yaklasanAsilar.length}</div>
            <div className="text-xs text-muted-foreground">7 gün içinde</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Stethoscope className="h-3.5 w-3.5" />Son 30 Gün
            </div>
            <div className="text-2xl font-bold">{sonKayitlar.length}</div>
            <div className="text-xs text-muted-foreground">kayıt</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="kayitlar">
        <TabsList>
          <TabsTrigger value="kayitlar">Son Kayıtlar</TabsTrigger>
          <TabsTrigger value="asi">Aşı Takvimi</TabsTrigger>
          <TabsTrigger value="hasta">Hasta Hayvanlar</TabsTrigger>
        </TabsList>

        <TabsContent value="kayitlar" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {sonKayitlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Son 30 günde kayıt yok</p>
              ) : (
                <div className="divide-y">
                  {sonKayitlar.map((k) => (
                    <div key={k.id} className="py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${KAYIT_TIP_RENK[k.kayitTipi]}`}>
                              {KAYIT_TIP_LABEL[k.kayitTipi]}
                            </span>
                            <Link href={`/hayvanlar/${k.hayvan.id}`} className="font-medium text-sm hover:underline">
                              #{k.hayvan.kupeNo}{k.hayvan.isim ? ` ${k.hayvan.isim}` : ""}
                            </Link>
                          </div>
                          {k.tani && <p className="text-sm mt-0.5">{k.tani}</p>}
                          {k.tedavi && <p className="text-xs text-muted-foreground">{k.tedavi}</p>}
                          {k.ilacAdi && (
                            <p className="text-xs text-muted-foreground">
                              💊 {k.ilacAdi}{k.ilacDozu ? ` — ${k.ilacDozu}` : ""}
                            </p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs text-muted-foreground">{tarihFormat(k.kayitTarihi)}</div>
                          {k.maliyet && <div className="text-xs font-medium">₺{Number(k.maliyet).toFixed(0)}</div>}
                          {k.veteriner && (
                            <div className="text-xs text-muted-foreground">{k.veteriner.ad} {k.veteriner.soyad}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="asi" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">Planlanan Aşılar (7 gün içinde)</CardTitle></CardHeader>
            <CardContent>
              {yaklasanAsilar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Yaklaşan aşı planı yok</p>
              ) : (
                <div className="divide-y">
                  {yaklasanAsilar.map((a) => (
                    <div key={a.id} className="flex items-center justify-between py-3">
                      <div>
                        <div className="text-sm font-medium">{a.asiAdi}</div>
                        {a.hayvan && (
                          <Link href={`/hayvanlar/${a.hayvan.id}`} className="text-xs text-muted-foreground hover:underline">
                            #{a.hayvan.kupeNo}{a.hayvan.isim ? ` ${a.hayvan.isim}` : ""}
                          </Link>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="text-xs text-muted-foreground">{tarihFormat(a.planlananTarih)}</div>
                        <div className="flex items-center gap-1.5">
                          <Badge variant={new Date(a.planlananTarih) <= bugun ? "destructive" : "secondary"} className="text-xs">
                            {new Date(a.planlananTarih) <= bugun ? "Gecikmiş" : "Planlandı"}
                          </Badge>
                          <AsiTamamlaButonu id={a.id} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hasta" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {hastaHayvanlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Hasta hayvan yok</p>
              ) : (
                <div className="divide-y">
                  {hastaHayvanlar.map((h) => (
                    <div key={h.id} className="flex items-center justify-between py-2.5">
                      <Link href={`/hayvanlar/${h.id}`} className="hover:underline">
                        <div className="font-medium text-sm">#{h.kupeNo}{h.isim ? ` — ${h.isim}` : ""}</div>
                        <div className="text-xs text-muted-foreground">{h.irk ?? "Irk belirtilmemiş"}</div>
                      </Link>
                      <Badge variant="destructive" className="text-xs">Hasta</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
