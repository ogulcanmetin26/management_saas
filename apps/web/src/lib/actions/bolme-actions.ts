"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

const BolmeSchema = z.object({
  ad: z.string().min(1, "Bölme adı zorunlu"),
  tip: z.enum(["laktasyon", "kuru", "duve", "buzagi", "hasta", "tohumlama", "genel"]),
  kapasite: z.string().optional(),
});

export async function bolmeEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "ayarlar_bolmeler", "create");

  const veri = BolmeSchema.parse({
    ad: formData.get("ad"),
    tip: formData.get("tip"),
    kapasite: formData.get("kapasite") || undefined,
  });

  await db.bolme.create({
    data: {
      isletmeId: kullanici.isletmeId!,
      ad: veri.ad,
      tip: veri.tip,
      kapasite: veri.kapasite ? parseInt(veri.kapasite) : null,
    },
  });

  revalidatePath("/ayarlar");
}
