"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

export async function yemStokuEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "beslenme", "create");
  const isletmeId = kullanici.isletmeId!;

  const yemAdi = formData.get("yemAdi") as string;
  const yemTipi = formData.get("yemTipi") as string;
  const miktarKg = Number(formData.get("miktarKg") ?? 0);
  const birimFiyat = formData.get("birimFiyat") ? Number(formData.get("birimFiyat")) : null;
  const kritikStokKg = formData.get("kritikStokKg") ? Number(formData.get("kritikStokKg")) : null;

  if (!yemAdi || !yemTipi) return { hata: "Yem adı ve tipi zorunludur" };

  await db.yemStogu.upsert({
    where: { isletmeId_yemAdi: { isletmeId, yemAdi } },
    create: {
      isletmeId,
      yemAdi,
      yemTipi: yemTipi as "kaba" | "kesif" | "mineral" | "karma",
      miktarKg,
      birimFiyat,
      kritikStokKg,
    },
    update: {
      miktarKg: { increment: miktarKg },
      birimFiyat: birimFiyat ?? undefined,
      kritikStokKg: kritikStokKg ?? undefined,
      sonGuncelleme: new Date(),
    },
  });

  revalidatePath("/beslenme");
}

export async function beslenmeKaydiEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "beslenme", "create");
  const isletmeId = kullanici.isletmeId!;

  const yemId = formData.get("yemId") as string;
  const miktarKg = Number(formData.get("miktarKg") ?? 0);
  const bolmeId = (formData.get("bolmeId") as string) || null;
  const hayvanId = (formData.get("hayvanId") as string) || null;
  const kayitTarihi = new Date(formData.get("kayitTarihi") as string);

  if (!yemId || miktarKg <= 0) return { hata: "Yem ve miktar zorunludur" };

  await db.$transaction(async (tx) => {
    await tx.beslenmeKaydi.create({
      data: {
        isletmeId,
        yemId,
        miktarKg,
        bolmeId,
        hayvanId,
        kayitTarihi,
        kaydedenId: kullanici.id,
      },
    });

    await tx.yemStogu.update({
      where: { id: yemId },
      data: {
        miktarKg: { decrement: miktarKg },
        sonGuncelleme: new Date(),
      },
    });
  });

  revalidatePath("/beslenme");
}

export async function yemStokuSil(id: string) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "beslenme", "delete");

  await db.yemStogu.update({
    where: { id, isletmeId: kullanici.isletmeId! },
    data: { aktif: false },
  });

  revalidatePath("/beslenme");
}
