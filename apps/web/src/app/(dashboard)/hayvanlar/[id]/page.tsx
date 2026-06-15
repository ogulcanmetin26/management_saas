import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SagimGirisFormu } from "@/components/sagim/sagim-giris-formu";
import { SaglikKaydiFormu } from "@/components/saglik/saglik-kaydi-formu";
import { UremeKaydiFormu } from "@/components/ureme/ureme-kaydi-formu";
import { HAYVAN_DURUM_LABEL, SAGIM_SIRASI_LABEL } from "@/lib/constants";
import { tarihFormat, tarihSaatFormat, gunFarki } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { Edit, Milk, Stethoscope, Heart, AlertTriangle, Calendar, Weight, Tag } from "lucide-react";

const DURUM_RENK: Record<string, string> = {
  aktif: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  gebe: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  kuruda: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  hasta: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pasif: "bg-muted text-muted-foreground",
  satildi: "bg-muted text-muted-foreground",
  oldu: "bg-muted text-muted-foreground",
};

const SAGLIK_TIP_LABEL: Record<string, string> = {
  muayene: "Muayene", asi: "Aşı", ilac: "İlaç",
  ameliyat: "Ameliyat", lab_sonucu: "Lab", gozlem: "Gözlem",
};

const UREME_TIP_LABEL: Record<string, string> = {
  kizginlik: "Kızgınlık", tohumlama: "Tohumlama",
  gebelik_kontrolu: "Gebelik Kontrolü", dogum: "Doğum",
  kuru_cikisi: "Kuruda Çıkış", kuruya_alma: "Kuruya Alma",
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const h = await db.hayvan.findUnique({ where: { id }, select: { kupeNo: true, isim: true } });
  if (!h) return { title: "Hayvan Bulunamadı" };
  return { title: `#${h.kupeNo}${h.isim ? " " + h.isim : ""}` };
}

export default async function HayvanDetaySayfasi({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const [hayvan, sagimler, sagliklar, uremeler, uyarilar] = await Promise.all([
    db.hayvan.findUnique({
      where: { id, isletmeId },
      include: { bolme: { select: { ad: true } } },
    }),
    db.sagimKaydi.findMany({
      where: { hayvanId: id, isletmeId },
      orderBy: { sagimTarihi: "desc" },
      take: 30,
    }),
    db.saglikKaydi.findMany({
      where: { hayvanId: id, isletmeId },
      orderBy: { kayitTarihi: "desc" },
      take: 20,
      include: { veteriner: { select: { ad: true, soyad: true } } },
    }),
    db.uremeKaydi.findMany({
      where: { hayvanId: id, isletmeId },
      orderBy: { kayitTarihi: "desc" },
      take: 10,
    }),
    db.uyari.findMany({
      where: { hayvanId: id, isletmeId, durum: "aktif" },
      orderBy: { olusturmaTarihi: "desc" },
    }),
  ]);

  if (!hayvan) notFound();

  const yas = hayvan.dogumTarihi
    ? Math.floor(gunFarki(new Date(), hayvan.dogumTarihi) / 365)
    : null;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const bugunSagim = sagimler
    .filter((s) => new Date(s.sagimTarihi) >= bugun)
    .reduce((acc, s) => acc + Number(s.miktarKg), 0);
  const sonSagim = sagimler[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`#${hayvan.kupeNo}${hayvan.isim ? " — " + hayvan.isim : ""}`}
        description={`${hayvan.irk ?? "Irk belirtilmemiş"} · ${hayvan.cinsiyet === "disi" ? "Dişi" : "Erkek"}${yas !== null ? ` · ${yas} yaş` : ""}`}
      >
        <Button asChild variant="outline" size="sm">
          <Link href={`/hayvanlar/${id}/duzenle`}>
            <Edit className="mr-2 h-4 w-4" />
            Düzenle
          </Link>
        </Button>
      </PageHeader>

      {/* Durum + aktif uyarılar */}
      <div className="flex flex-wrap gap-2">
        <span className={cn("inline-flex items-center px-3 py-1 rounded-full text-sm font-medium", DURUM_RENK[hayvan.durum])}>
          {HAYVAN_DURUM_LABEL[hayvan.durum]}
        </span>
        {uyarilar.map((u) => (
          <span
            key={u.id}
            className={cn(
              "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium",
              u.oncelik === "kritik"
                ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"
            )}
          >
            <AlertTriangle className="h-3 w-3" />
            {u.baslik}
          </span>
        ))}
      </div>

      {/* Özet kartları */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Milk className="h-3.5 w-3.5" />Bugün
            </div>
            <div className="text-xl font-bold">{bugunSagim.toFixed(1)} kg</div>
            <div className="text-xs text-muted-foreground">toplam süt</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Milk className="h-3.5 w-3.5" />Son Sağım
            </div>
            <div className="text-xl font-bold">
              {sonSagim ? `${Number(sonSagim.miktarKg).toFixed(1)} kg` : "—"}
            </div>
            <div className="text-xs text-muted-foreground">
              {sonSagim ? tarihFormat(sonSagim.sagimTarihi) : "kayıt yok"}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Tag className="h-3.5 w-3.5" />Bölme
            </div>
            <div className="text-xl font-bold truncate">{hayvan.bolme?.ad ?? "—"}</div>
            <div className="text-xs text-muted-foreground">konum</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Weight className="h-3.5 w-3.5" />Ağırlık
            </div>
            <div className="text-xl font-bold">
              {hayvan.canliAgirlik ? `${hayvan.canliAgirlik} kg` : "—"}
            </div>
            <div className="text-xs text-muted-foreground">canlı ağırlık</div>
          </CardContent>
        </Card>
      </div>

      {/* Sekmeler */}
      <Tabs defaultValue="sagim">
        <TabsList className="grid grid-cols-4 w-full sm:w-auto">
          <TabsTrigger value="sagim" className="gap-1.5">
            <Milk className="h-4 w-4" /><span className="hidden sm:inline">Sağım</span>
          </TabsTrigger>
          <TabsTrigger value="saglik" className="gap-1.5">
            <Stethoscope className="h-4 w-4" /><span className="hidden sm:inline">Sağlık</span>
          </TabsTrigger>
          <TabsTrigger value="ureme" className="gap-1.5">
            <Heart className="h-4 w-4" /><span className="hidden sm:inline">Üreme</span>
          </TabsTrigger>
          <TabsTrigger value="bilgiler" className="gap-1.5">
            <Calendar className="h-4 w-4" /><span className="hidden sm:inline">Bilgiler</span>
          </TabsTrigger>
        </TabsList>

        {/* Sağım */}
        <TabsContent value="sagim" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-1">
              <CardHeader><CardTitle className="text-sm">Sağım Girişi</CardTitle></CardHeader>
              <CardContent><SagimGirisFormu hayvanId={id} /></CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-sm">Son Sağımlar</CardTitle></CardHeader>
              <CardContent>
                {sagimler.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Henüz sağım kaydı yok</p>
                ) : (
                  <div className="divide-y">
                    {sagimler.map((s) => (
                      <div key={s.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <div className="text-sm font-medium">{Number(s.miktarKg).toFixed(1)} kg</div>
                          <div className="text-xs text-muted-foreground">
                            {s.sira ? SAGIM_SIRASI_LABEL[s.sira] + " · " : ""}{tarihFormat(s.sagimTarihi)}
                          </div>
                        </div>
                        {s.somatikHucre && (
                          <Badge variant={s.somatikHucre > 400000 ? "destructive" : "secondary"} className="text-xs">
                            SCC: {(s.somatikHucre / 1000).toFixed(0)}K
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Sağlık */}
        <TabsContent value="saglik" className="mt-4 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-1">
              <CardHeader><CardTitle className="text-sm">Yeni Kayıt</CardTitle></CardHeader>
              <CardContent><SaglikKaydiFormu hayvanId={id} /></CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle className="text-sm">Sağlık Geçmişi</CardTitle></CardHeader>
              <CardContent>
                {sagliklar.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Sağlık kaydı yok</p>
                ) : (
                  <div className="divide-y">
                    {sagliklar.map((k) => (
                      <div key={k.id} className="py-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">{SAGLIK_TIP_LABEL[k.kayitTipi]}</Badge>
                              {k.tani && <span className="text-sm font-medium">{k.tani}</span>}
                            </div>
                            {k.tedavi && <p className="text-xs text-muted-foreground mt-0.5">{k.tedavi}</p>}
                            {k.ilacAdi && (
                              <p className="text-xs text-muted-foreground">
                                💊 {k.ilacAdi}{k.ilacDozu ? ` — ${k.ilacDozu}` : ""}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs text-muted-foreground">{tarihFormat(k.kayitTarihi)}</div>
                            {k.maliyet && <div className="text-xs font-medium">₺{Number(k.maliyet).toFixed(0)}</div>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Üreme */}
        <TabsContent value="ureme" className="mt-4">
          <div className="flex justify-end">
            <UremeKaydiFormu hayvanlar={[]} varsayilanHayvanId={id} butonLabel="Kayıt Ekle" />
          </div>
          <Card>
            <CardHeader><CardTitle className="text-sm">Üreme Geçmişi</CardTitle></CardHeader>
            <CardContent>
              {uremeler.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Üreme kaydı yok</p>
              ) : (
                <div className="divide-y">
                  {uremeler.map((u) => (
                    <div key={u.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <div className="text-sm font-medium">{UREME_TIP_LABEL[u.olayTipi] ?? u.olayTipi}</div>
                        {u.notlar && <div className="text-xs text-muted-foreground">{u.notlar}</div>}
                      </div>
                      <div className="text-xs text-muted-foreground">{tarihFormat(u.kayitTarihi)}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Bilgiler */}
        <TabsContent value="bilgiler" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {[
                  { etiket: "Küpe No", deger: `#${hayvan.kupeNo}` },
                  { etiket: "İsim", deger: hayvan.isim },
                  { etiket: "Irk", deger: hayvan.irk },
                  { etiket: "Cinsiyet", deger: hayvan.cinsiyet === "disi" ? "Dişi" : "Erkek" },
                  { etiket: "Doğum Tarihi", deger: hayvan.dogumTarihi ? tarihFormat(hayvan.dogumTarihi) : null },
                  { etiket: "Yaş", deger: yas !== null ? `${yas} yaş` : null },
                  { etiket: "Canlı Ağırlık", deger: hayvan.canliAgirlik ? `${hayvan.canliAgirlik} kg` : null },
                  { etiket: "Bölme", deger: hayvan.bolme?.ad },
                  { etiket: "Giriş Tarihi", deger: hayvan.girisTarihi ? tarihFormat(hayvan.girisTarihi) : null },
                  { etiket: "Giriş Tipi", deger: hayvan.girisTipi === "dogum" ? "Doğum" : hayvan.girisTipi === "satin_alma" ? "Satın Alma" : "Transfer" },
                  { etiket: "Durum", deger: HAYVAN_DURUM_LABEL[hayvan.durum] },
                  { etiket: "Kayıt Tarihi", deger: tarihSaatFormat(hayvan.olusturmaTarihi) },
                ].map(({ etiket, deger }) => (
                  <div key={etiket}>
                    <dt className="text-xs text-muted-foreground">{etiket}</dt>
                    <dd className="text-sm font-medium mt-0.5">{deger ?? "—"}</dd>
                  </div>
                ))}
              </dl>
              {hayvan.notlar && (
                <div className="mt-4 pt-4 border-t">
                  <dt className="text-xs text-muted-foreground mb-1">Notlar</dt>
                  <dd className="text-sm">{hayvan.notlar}</dd>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
