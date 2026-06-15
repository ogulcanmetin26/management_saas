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

export async function sagimKaydiSil(id: string, hayvanId: string) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "sagim", "delete");

  await db.sagimKaydi.delete({
    where: { id, isletmeId: kullanici.isletmeId! },
  });

  revalidatePath(`/hayvanlar/${hayvanId}`);
  revalidatePath("/sagim");
}
