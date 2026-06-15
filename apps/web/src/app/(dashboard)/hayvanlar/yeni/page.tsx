import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { HayvanFormu } from "@/components/hayvanlar/hayvan-formu";

export const metadata: Metadata = { title: "Yeni Hayvan Ekle" };

export default async function YeniHayvanSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const bolmeler = await db.bolme.findMany({
    where: { isletmeId, aktif: true },
    orderBy: { ad: "asc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Yeni Hayvan Ekle"
        description="Sürüye yeni hayvan kaydı oluştur"
      />
      <HayvanFormu bolmeler={bolmeler} />
    </div>
  );
}
