import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { HayvanListesiTablosu } from "@/components/hayvanlar/hayvan-listesi-tablosu";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { HayvanDurum } from "@prisma/client";

export const metadata: Metadata = { title: "Hayvanlar" };

interface SearchParams {
  durum?: string;
  irk?: string;
  arama?: string;
  sayfa?: string;
}

export default async function HayvanlarSayfasi({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;
  const params = await searchParams;

  const durum = params.durum as HayvanDurum | undefined;
  const irk = params.irk;
  const arama = params.arama;
  const sayfa = Number(params.sayfa ?? 1);
  const limit = 25;

  const where = {
    isletmeId,
    aktif: true,
    ...(durum ? { durum } : {}),
    ...(irk ? { irk } : {}),
    ...(arama
      ? {
          OR: [
            { kupeNo: { contains: arama, mode: "insensitive" as const } },
            { isim: { contains: arama, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [hayvanlar, toplam] = await Promise.all([
    db.hayvan.findMany({
      where,
      include: {
        bolme: { select: { ad: true } },
        sagimKayitlari: {
          orderBy: { sagimTarihi: "desc" },
          take: 1,
          select: { miktarKg: true, sagimTarihi: true },
        },
        uyarilar: {
          where: { durum: "aktif" },
          select: { id: true, oncelik: true },
        },
      },
      orderBy: { kupeNo: "asc" },
      skip: (sayfa - 1) * limit,
      take: limit,
    }),
    db.hayvan.count({ where }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Hayvanlar" description={`${toplam} hayvan`}>
        <Button asChild>
          <Link href="/hayvanlar/yeni">
            <Plus className="mr-2 h-4 w-4" />
            Yeni Hayvan
          </Link>
        </Button>
      </PageHeader>
      <HayvanListesiTablosu
        hayvanlar={hayvanlar}
        toplam={toplam}
        sayfa={sayfa}
        limit={limit}
        secilenDurum={durum}
        secilenIrk={irk}
        arananMetin={arama}
      />
    </div>
  );
}
