"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

const SagimSchema = z.object({
  hayvanId: z.string().min(1),
  sagimTarihi: z.string().min(1),
  sira: z.enum(["sabah", "ogle", "aksam", "gece"]),
  miktarKg: z.string().min(1),
  sicaklik: z.string().optional(),
  somatikHucre: z.string().optional(),
  notlar: z.string().optional(),
});

export async function sagimKaydiEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "sagim", "create");

  const veri = SagimSchema.parse({
    hayvanId: formData.get("hayvanId"),
    sagimTarihi: formData.get("sagimTarihi"),
    sira: formData.get("sagimSirasi"),
    miktarKg: formData.get("miktarKg"),
    sicaklik: formData.get("sicaklik") || undefined,
    somatikHucre: formData.get("somatikHucre") || undefined,
    notlar: formData.get("notlar") || undefined,
  });

  await db.sagimKaydi.create({
    data: {
      isletmeId: kullanici.isletmeId!,
      hayvanId: veri.hayvanId,
      sagimTarihi: new Date(veri.sagimTarihi),
      sira: veri.sira,
      miktarKg: parseFloat(veri.miktarKg),
      sicaklik: veri.sicaklik ? parseFloat(veri.sicaklik) : null,
      somatikHucre: veri.somatikHucre ? parseInt(veri.somatikHucre) : null,
      kaydedenId: kullanici.id,
    },
  });

  revalidatePath(`/hayvanlar/${veri.hayvanId}`);
  revalidatePath("/sagim");
  revalidatePath("/panel");
}

export async function topluSagimKaydiEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "sagim", "create");
  const isletmeId = kullanici.isletmeId!;

  const sagimTarihi = new Date(formData.get("sagimTarihi") as string);
  const sira = formData.get("sira") as "sabah" | "ogle" | "aksam" | "gece";

  const kayitlar: Array<{
    isletmeId: string;
    hayvanId: string;
    sagimTarihi: Date;
    sira: "sabah" | "ogle" | "aksam" | "gece";
    miktarKg: number;
    kaydedenId: string;
  }> = [];

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("miktar_") || !value || value === "") continue;
    const hayvanId = key.replace("miktar_", "");
    const miktar = parseFloat(value as string);
    if (isNaN(miktar) || miktar <= 0) continue;
    kayitlar.push({ isletmeId, hayvanId, sagimTarihi, sira, miktarKg: miktar, kaydedenId: kullanici.id });
  }

  if (kayitlar.length === 0) return { hata: "En az bir hayvan için miktar girin" };

  await db.sagimKaydi.createMany({ data: kayitlar });

  revalidatePath("/sagim");
  revalidatePath("/panel");
  return { basari: true, sayi: kayitlar.length };
}

export async function sagimKaydiSil(id: string, hayvanId: string) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "sagim", "delete");

  await db.sagimKaydi.delete({
    where: { id, isletmeId: kullanici.isletmeId! },
  });

  revalidatePath(`/hayvanlar/${hayvanId}`);
  revalidatePath("/sagim");
}
