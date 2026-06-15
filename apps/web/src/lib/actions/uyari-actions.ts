"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import type { UyariDurum } from "@prisma/client";

export async function uyariDurumGuncelle(id: string, durum: UyariDurum) {
  const kullanici = await oturumAl();

  await db.uyari.update({
    where: { id, isletmeId: kullanici.isletmeId! },
    data: {
      durum,
      ...(durum === "cozuldu" ? { cozumTarihi: new Date() } : {}),
    },
  });

  revalidatePath("/uyarilar");
  revalidatePath(`/uyarilar/${id}`);
  revalidatePath("/panel");
}
