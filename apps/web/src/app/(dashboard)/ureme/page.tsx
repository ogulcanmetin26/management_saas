import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tarihFormat, gunFarki } from "@/lib/date-utils";
import { UremeKaydiFormu } from "@/components/ureme/ureme-kaydi-formu";
import { Heart, Baby, Calendar } from "lucide-react";

export const metadata: Metadata = { title: "Üreme Yönetimi" };

const OLAY_TIP_LABEL: Record<string, string> = {
  kizginlik: "Kızgınlık",
  tohumlama: "Tohumlama",
  gebelik_kontrolu: "Gebelik Kontrolü",
  dogum: "Doğum",
  kuru_cikisi: "Kuruda Çıkış",
  kuruya_alma: "Kuruya Alma",
};

const OLAY_TIP_RENK: Record<string, string> = {
  kizginlik: "bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400",
  tohumlama: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  gebelik_kontrolu: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  dogum: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  kuru_cikisi: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  kuruya_alma: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
};

export default async function UremeSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const otuzGunSonra = new Date(bugun);
  otuzGunSonra.setDate(otuzGunSonra.getDate() + 30);

  const [gebeHayvanlar, yaklasanDogumlar, sonKayitlar, disiFaktifHayvanlar] = await Promise.all([
    db.hayvan.findMany({
      where: { isletmeId, durum: "gebe", aktif: true },
      include: {
        uremeKayitlari: {
          where: { olayTipi: { in: ["tohumlama", "gebelik_kontrolu"] } },
          orderBy: { kayitTarihi: "desc" },
          take: 1,
          select: { tahminiDogumTarihi: true, kayitTarihi: true },
        },
      },
      orderBy: { kupeNo: "asc" },
    }),
    db.uremeKaydi.findMany({
      where: {
        isletmeId,
        tahminiDogumTarihi: { lte: otuzGunSonra, gte: bugun },
      },
      include: { hayvan: { select: { id: true, kupeNo: true, isim: true } } },
      orderBy: { tahminiDogumTarihi: "asc" },
    }),
    db.uremeKaydi.findMany({
      where: { isletmeId },
      include: { hayvan: { select: { id: true, kupeNo: true, isim: true } } },
      orderBy: { kayitTarihi: "desc" },
      take: 50,
    }),
    db.hayvan.findMany({
      where: { isletmeId, aktif: true, cinsiyet: "disi" },
      select: { id: true, kupeNo: true, isim: true },
      orderBy: { kupeNo: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Üreme Yönetimi" description="Kızgınlık, tohumlama ve doğum takibi">
        <UremeKaydiFormu hayvanlar={disiFaktifHayvanlar} />
      </PageHeader>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Heart className="h-3.5 w-3.5 text-pink-500" />Gebe
            </div>
            <div className="text-2xl font-bold">{gebeHayvanlar.length}</div>
            <div className="text-xs text-muted-foreground">gebe hayvan</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Baby className="h-3.5 w-3.5 text-green-500" />Yaklaşan Doğum
            </div>
            <div className="text-2xl font-bold text-green-600">{yaklasanDogumlar.length}</div>
            <div className="text-xs text-muted-foreground">30 gün içinde</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Calendar className="h-3.5 w-3.5" />Toplam Kayıt
            </div>
            <div className="text-2xl font-bold">{sonKayitlar.length}</div>
            <div className="text-xs text-muted-foreground">üreme kaydı</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="gebe">
        <TabsList>
          <TabsTrigger value="gebe">Gebe Hayvanlar</TabsTrigger>
          <TabsTrigger value="dogum">Yaklaşan Doğumlar</TabsTrigger>
          <TabsTrigger value="kayitlar">Tüm Kayıtlar</TabsTrigger>
        </TabsList>

        <TabsContent value="gebe" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {gebeHayvanlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Gebe hayvan yok</p>
              ) : (
                <div className="divide-y">
                  {gebeHayvanlar.map((h) => {
                    const sonKayit = h.uremeKayitlari[0];
                    const tahminiDogum = sonKayit?.tahminiDogumTarihi;
                    const kalanGun = tahminiDogum
                      ? Math.ceil(gunFarki(new Date(tahminiDogum), bugun))
                      : null;
                    return (
                      <div key={h.id} className="flex items-center justify-between py-2.5">
                        <Link href={`/hayvanlar/${h.id}`} className="hover:underline">
                          <div className="font-medium text-sm">#{h.kupeNo}{h.isim ? ` — ${h.isim}` : ""}</div>
                          {tahminiDogum && (
                            <div className="text-xs text-muted-foreground">
                              Tahmini doğum: {tarihFormat(tahminiDogum)}
                            </div>
                          )}
                        </Link>
                        {kalanGun !== null && (
                          <Badge variant={kalanGun <= 14 ? "destructive" : kalanGun <= 30 ? "secondary" : "outline"} className="text-xs">
                            {kalanGun <= 0 ? "Bugün/Geçti" : `${kalanGun} gün`}
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="dogum" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">30 Gün İçinde Doğum Beklenenler</CardTitle></CardHeader>
            <CardContent>
              {yaklasanDogumlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Yaklaşan doğum yok</p>
              ) : (
                <div className="divide-y">
                  {yaklasanDogumlar.map((k) => {
                    const kalanGun = Math.ceil(gunFarki(new Date(k.tahminiDogumTarihi!), bugun));
                    return (
                      <div key={k.id} className="flex items-center justify-between py-2.5">
                        <Link href={`/hayvanlar/${k.hayvan.id}`} className="hover:underline">
                          <div className="font-medium text-sm">
                            #{k.hayvan.kupeNo}{k.hayvan.isim ? ` ${k.hayvan.isim}` : ""}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {tarihFormat(k.tahminiDogumTarihi!)}
                          </div>
                        </Link>
                        <Badge variant={kalanGun <= 7 ? "destructive" : "secondary"} className="text-xs">
                          {kalanGun <= 0 ? "Bugün/Geçti" : `${kalanGun} gün`}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kayitlar" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {sonKayitlar.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Üreme kaydı yok</p>
              ) : (
                <div className="divide-y">
                  {sonKayitlar.map((k) => (
                    <div key={k.id} className="flex items-center justify-between py-2.5">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${OLAY_TIP_RENK[k.olayTipi]}`}>
                          {OLAY_TIP_LABEL[k.olayTipi]}
                        </span>
                        <Link href={`/hayvanlar/${k.hayvan.id}`} className="text-sm font-medium hover:underline">
                          #{k.hayvan.kupeNo}
                        </Link>
                      </div>
                      <div className="text-xs text-muted-foreground">{tarihFormat(k.kayitTarihi)}</div>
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
