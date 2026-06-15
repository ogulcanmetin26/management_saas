import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BolmelerAyarlari } from "@/components/ayarlar/bolmeler-ayarlari";
import { KullanicilarListesi } from "@/components/ayarlar/kullanicilar-listesi";
import { ROLLER_LABEL, BOLME_TIP_LABEL } from "@/lib/constants";
import { Building2, Users, LayoutGrid } from "lucide-react";

export const metadata: Metadata = { title: "Ayarlar" };

export default async function AyarlarSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const [isletme, kullanicilar, bolmeler] = await Promise.all([
    db.isletme.findUnique({ where: { id: isletmeId } }),
    db.kullanici.findMany({
      where: { isletmeId, aktif: true },
      orderBy: { ad: "asc" },
      select: { id: true, ad: true, soyad: true, email: true, rol: true, olusturmaTarihi: true },
    }),
    db.bolme.findMany({
      where: { isletmeId, aktif: true },
      orderBy: { ad: "asc" },
      include: { _count: { select: { hayvanlar: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Ayarlar" description="İşletme, kullanıcı ve bölme yönetimi" />

      <Tabs defaultValue="isletme">
        <TabsList>
          <TabsTrigger value="isletme" className="gap-1.5">
            <Building2 className="h-4 w-4" /><span className="hidden sm:inline">İşletme</span>
          </TabsTrigger>
          <TabsTrigger value="kullanicilar" className="gap-1.5">
            <Users className="h-4 w-4" /><span className="hidden sm:inline">Kullanıcılar</span>
          </TabsTrigger>
          <TabsTrigger value="bolmeler" className="gap-1.5">
            <LayoutGrid className="h-4 w-4" /><span className="hidden sm:inline">Bölmeler</span>
          </TabsTrigger>
        </TabsList>

        {/* İşletme bilgileri */}
        <TabsContent value="isletme" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-sm">İşletme Bilgileri</CardTitle></CardHeader>
            <CardContent>
              {isletme ? (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                  {[
                    { etiket: "İşletme Adı", deger: isletme.ad },
                    { etiket: "Vergi No", deger: isletme.vergiNo },
                    { etiket: "İl", deger: isletme.il },
                    { etiket: "İlçe", deger: isletme.ilce },
                    { etiket: "Telefon", deger: isletme.telefon },
                    { etiket: "E-posta", deger: isletme.email },
                    { etiket: "Abonelik", deger: isletme.abonelikPlani },
                  ].map(({ etiket, deger }) => (
                    <div key={etiket}>
                      <dt className="text-xs text-muted-foreground">{etiket}</dt>
                      <dd className="text-sm font-medium mt-0.5">{deger ?? "—"}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm text-muted-foreground">İşletme bulunamadı</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kullanıcılar */}
        <TabsContent value="kullanicilar" className="mt-4">
          <KullanicilarListesi
            kullanicilar={kullanicilar}
            mevcutKullanici={session!.kullanici}
          />
        </TabsContent>

        {/* Bölmeler */}
        <TabsContent value="bolmeler" className="mt-4">
          <BolmelerAyarlari bolmeler={bolmeler} isletmeId={isletmeId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
