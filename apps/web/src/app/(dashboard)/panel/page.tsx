import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { UyariOzetiKarti } from "@/components/dashboard/uyari-ozeti-karti";
import { HizliErisim } from "@/components/dashboard/hizli-erisim";
import { SuruDurumKarti } from "@/components/dashboard/suru-durum-karti";
import { tarihFormat } from "@/lib/date-utils";
import { Beef, Droplets, AlertTriangle, Baby } from "lucide-react";
import { addDays } from "date-fns";

export const metadata: Metadata = { title: "Panel" };

export default async function PanelSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bugun = new Date();
  bugun.setHours(0, 0, 0, 0);
  const yediGunSonra = addDays(bugun, 7);

  const [
    aktifHayvanSayisi,
    bugunSagimToplami,
    kritikUyariSayisi,
    aktifUyariSayisi,
    yaklasanDogumSayisi,
    gebeHayvanSayisi,
    hastaHayvanSayisi,
    kurudaHayvanSayisi,
  ] = await Promise.all([
    db.hayvan.count({ where: { isletmeId, durum: "aktif", aktif: true } }),
    db.sagimKaydi.aggregate({
      where: { isletmeId, sagimTarihi: { gte: bugun } },
      _sum: { miktarKg: true },
    }),
    db.uyari.count({
      where: { isletmeId, durum: "aktif", oncelik: "kritik" },
    }),
    db.uyari.count({
      where: { isletmeId, durum: "aktif" },
    }),
    db.uremeKaydi.count({
      where: {
        isletmeId,
        olayTipi: "tohumlama",
        gebelikSonucu: "gebe",
        tahminiDogumTarihi: { gte: bugun, lte: yediGunSonra },
      },
    }),
    db.hayvan.count({ where: { isletmeId, durum: "gebe", aktif: true } }),
    db.hayvan.count({ where: { isletmeId, durum: "hasta", aktif: true } }),
    db.hayvan.count({ where: { isletmeId, durum: "kuruda", aktif: true } }),
  ]);

  const aktifUyarilar = await db.uyari.findMany({
    where: { isletmeId, durum: "aktif" },
    include: { hayvan: { select: { kupeNo: true, isim: true } } },
    orderBy: [{ oncelik: "desc" }, { olusturmaTarihi: "desc" }],
    take: 5,
  });

  const kullanici = session!.kullanici;
  const selamlama = `İyi günler, ${kullanici.ad} Bey/Hanım`;

  return (
    <div className="space-y-6">
      <PageHeader
        title={selamlama}
        description={`${tarihFormat(new Date(), "d MMMM yyyy, EEEE")} • ${aktifHayvanSayisi} Aktif Hayvan`}
      />

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Aktif Sürü"
          value={aktifHayvanSayisi}
          icon={Beef}
          description="toplam hayvan"
        />
        <StatCard
          title="Bugün Sağım"
          value={`${(Number(bugunSagimToplami._sum.miktarKg) || 0).toFixed(0)} kg`}
          icon={Droplets}
          description="toplam süt"
        />
        <StatCard
          title="Kritik Uyarı"
          value={kritikUyariSayisi}
          icon={AlertTriangle}
          description={`${aktifUyariSayisi} aktif uyarı`}
          variant={kritikUyariSayisi > 0 ? "destructive" : "default"}
        />
        <StatCard
          title="Yakın Doğum"
          value={yaklasanDogumSayisi}
          icon={Baby}
          description="7 gün içinde"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Uyarı Özeti */}
        <div className="lg:col-span-2">
          <UyariOzetiKarti uyarilar={aktifUyarilar} toplamSayi={aktifUyariSayisi} />
        </div>

        {/* Sürü Durumu */}
        <SuruDurumKarti
          gebeHayvan={gebeHayvanSayisi}
          hastaHayvan={hastaHayvanSayisi}
          kurudaHayvan={kurudaHayvanSayisi}
          aktifHayvan={aktifHayvanSayisi}
        />
      </div>

      {/* Hızlı Erişim */}
      <HizliErisim />
    </div>
  );
}
