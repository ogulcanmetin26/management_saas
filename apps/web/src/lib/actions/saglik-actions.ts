"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

const SaglikSchema = z.object({
  hayvanId: z.string().min(1),
  kayitTarihi: z.string().min(1),
  kayitTipi: z.enum(["muayene", "asi", "ilac", "ameliyat", "lab_sonucu", "gozlem"]),
  tani: z.string().optional(),
  tedavi: z.string().optional(),
  ilacAdi: z.string().optional(),
  ilacDozu: z.string().optional(),
  maliyet: z.string().optional(),
  notlar: z.string().optional(),
});

export async function saglikKaydiEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "saglik", "create");

  const veri = SaglikSchema.parse({
    hayvanId: formData.get("hayvanId"),
    kayitTarihi: formData.get("kayitTarihi"),
    kayitTipi: formData.get("kayitTipi"),
    tani: formData.get("tani") || undefined,
    tedavi: formData.get("tedavi") || undefined,
    ilacAdi: formData.get("ilacAdi") || undefined,
    ilacDozu: formData.get("doz") || undefined,
    maliyet: formData.get("maliyet") || undefined,
    notlar: formData.get("notlar") || undefined,
  });

  await db.saglikKaydi.create({
    data: {
      isletmeId: kullanici.isletmeId!,
      hayvanId: veri.hayvanId,
      kayitTarihi: new Date(veri.kayitTarihi),
      kayitTipi: veri.kayitTipi,
      tani: veri.tani,
      tedavi: veri.tedavi,
      ilacAdi: veri.ilacAdi,
      ilacDozu: veri.ilacDozu,
      maliyet: veri.maliyet ? parseFloat(veri.maliyet) : null,
      notlar: veri.notlar,
      veterinerId: kullanici.id,
    },
  });

  revalidatePath(`/hayvanlar/${veri.hayvanId}`);
  revalidatePath("/saglik");
}
