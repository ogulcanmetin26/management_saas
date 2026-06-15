import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { HayvanDuzenleFormu } from "@/components/hayvanlar/hayvan-duzenle-formu";

export const metadata: Metadata = { title: "Hayvan Düzenle" };

export default async function HayvanDuzenleSayfasi({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const [hayvan, bolmeler] = await Promise.all([
    db.hayvan.findUnique({
      where: { id, isletmeId },
    }),
    db.bolme.findMany({
      where: { isletmeId, aktif: true },
      orderBy: { ad: "asc" },
    }),
  ]);

  if (!hayvan) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`#${hayvan.kupeNo} Düzenle`}
        description="Hayvan bilgilerini güncelle"
      />
      <HayvanDuzenleFormu hayvan={hayvan} bolmeler={bolmeler} />
    </div>
  );
}
