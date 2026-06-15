import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { UyariListesi } from "@/components/uyarilar/uyari-listesi";
import type { UyariDurum, UyariOncelik } from "@prisma/client";

export const metadata: Metadata = { title: "Uyarılar" };

interface SearchParams {
  durum?: string;
  oncelik?: string;
  sayfa?: string;
}

export default async function UyarilarSayfasi({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;
  const params = await searchParams;

  const durum = (params.durum ?? "aktif") as UyariDurum;
  const oncelik = params.oncelik as UyariOncelik | undefined;
  const sayfa = Number(params.sayfa ?? 1);
  const limit = 20;

  const where = {
    isletmeId,
    durum,
    ...(oncelik ? { oncelik } : {}),
  };

  const [uyarilar, toplam] = await Promise.all([
    db.uyari.findMany({
      where,
      include: {
        hayvan: { select: { kupeNo: true, isim: true } },
      },
      orderBy: [{ oncelik: "desc" }, { olusturmaTarihi: "desc" }],
      skip: (sayfa - 1) * limit,
      take: limit,
    }),
    db.uyari.count({ where }),
  ]);

  const [kritikSayi, yuksekSayi, ortaSayi, dusukSayi] = await Promise.all([
    db.uyari.count({ where: { isletmeId, durum: "aktif", oncelik: "kritik" } }),
    db.uyari.count({ where: { isletmeId, durum: "aktif", oncelik: "yuksek" } }),
    db.uyari.count({ where: { isletmeId, durum: "aktif", oncelik: "orta" } }),
    db.uyari.count({ where: { isletmeId, durum: "aktif", oncelik: "dusuk" } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Uyarı Merkezi"
        description={`${toplam} uyarı`}
      />
      <UyariListesi
        uyarilar={uyarilar}
        toplam={toplam}
        sayfa={sayfa}
        limit={limit}
        secilenDurum={durum}
        secilenOncelik={oncelik}
        ozet={{ kritik: kritikSayi, yuksek: yuksekSayi, orta: ortaSayi, dusuk: dusukSayi }}
      />
    </div>
  );
}
