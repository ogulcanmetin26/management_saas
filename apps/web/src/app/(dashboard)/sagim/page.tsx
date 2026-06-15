import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tarihFormat } from "@/lib/date-utils";
import { SAGIM_SIRASI_LABEL } from "@/lib/constants";
import { TopluSagimFormu } from "@/components/sagim/toplu-sagim-formu";
import { Milk, TrendingUp, TrendingDown } from "lucide-react";

export const metadata: Metadata = { title: "Sağım Yönetimi" };

export default async function SagimSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const dun = new Date(bugun);
  dun.setDate(dun.getDate() - 1);

  const [bugunKayitlar, dunToplamRaw, sonKayitlar, hayvanlar] = await Promise.all([
    db.sagimKaydi.findMany({
      where: { isletmeId, sagimTarihi: { gte: bugun } },
      include: { hayvan: { select: { kupeNo: true, isim: true, id: true } } },
      orderBy: { sagimTarihi: "desc" },
    }),
    db.sagimKaydi.aggregate({
      where: { isletmeId, sagimTarihi: { gte: dun, lt: bugun } },
      _sum: { miktarKg: true },
    }),
    db.sagimKaydi.findMany({
      where: { isletmeId },
      include: { hayvan: { select: { kupeNo: true, isim: true, id: true } } },
      orderBy: { sagimTarihi: "desc" },
      take: 50,
    }),
    db.hayvan.findMany({
      where: { isletmeId, aktif: true, durum: { in: ["aktif", "gebe"] } },
      select: { id: true, kupeNo: true, isim: true },
      orderBy: { kupeNo: "asc" },
    }),
  ]);

  const bugunToplam = bugunKayitlar.reduce((acc, k) => acc + Number(k.miktarKg), 0);
  const dunToplam = Number(dunToplamRaw._sum.miktarKg ?? 0);
  const fark = dunToplam > 0 ? ((bugunToplam - dunToplam) / dunToplam) * 100 : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sağım Yönetimi"
        description="Günlük sağım takibi ve kayıtları"
      >
        <TopluSagimFormu hayvanlar={hayvanlar} />
      </PageHeader>

      {/* Özet kartlar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Milk className="h-3.5 w-3.5" />
              Bugün Toplam
            </div>
            <div className="text-2xl font-bold">{bugunToplam.toFixed(1)} kg</div>
            <div className="flex items-center gap-1 mt-1">
              {fark >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-500" />
              )}
              <span className={`text-xs ${fark >= 0 ? "text-green-600" : "text-red-600"}`}>
                {fark >= 0 ? "+" : ""}{fark.toFixed(1)}% dünden
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-xs text-muted-foreground mb-1">Dün Toplam</div>
            <div className="text-2xl font-bold">{dunToplam.toFixed(1)} kg</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-xs text-muted-foreground mb-1">Bugün Kayıt</div>
            <div className="text-2xl font-bold">{bugunKayitlar.length}</div>
            <div className="text-xs text-muted-foreground">{hayvanlar.length} aktif hayvan</div>
          </CardContent>
        </Card>
      </div>

      {/* Bugünün kayıtları */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Bugünkü Sağımlar</CardTitle>
        </CardHeader>
        <CardContent>
          {bugunKayitlar.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              Bugün henüz sağım kaydı yok. Hayvan detay sayfasından giriş yapabilirsin.
            </p>
          ) : (
            <div className="divide-y">
              {bugunKayitlar.map((k) => (
                <div key={k.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/hayvanlar/${k.hayvanId}`}
                      className="font-medium text-sm hover:underline"
                    >
                      #{k.hayvan.kupeNo}
                      {k.hayvan.isim && (
                        <span className="text-muted-foreground ml-1 font-normal">
                          {k.hayvan.isim}
                        </span>
                      )}
                    </Link>
                    <Badge variant="outline" className="text-xs">
                      {k.sira ? SAGIM_SIRASI_LABEL[k.sira] : ""}
                    </Badge>
                  </div>
                  <div className="text-sm font-medium">{Number(k.miktarKg).toFixed(1)} kg</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Son kayıtlar (genel) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Son 50 Kayıt</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {sonKayitlar.map((k) => (
              <div key={k.id} className="flex items-center justify-between py-2">
                <div>
                  <Link
                    href={`/hayvanlar/${k.hayvanId}`}
                    className="text-sm font-medium hover:underline"
                  >
                    #{k.hayvan.kupeNo}
                  </Link>
                  <span className="text-xs text-muted-foreground ml-2">
                    {k.sira ? SAGIM_SIRASI_LABEL[k.sira] : ""} · {tarihFormat(k.sagimTarihi)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">{Number(k.miktarKg).toFixed(1)} kg</span>
                  {k.somatikHucre && (
                    <Badge
                      variant={k.somatikHucre > 400000 ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      SCC {(k.somatikHucre / 1000).toFixed(0)}K
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
