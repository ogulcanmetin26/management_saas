"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

export async function uremeKaydiEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "ureme", "create");
  const isletmeId = kullanici.isletmeId!;

  const hayvanId = formData.get("hayvanId") as string;
  const olayTipi = formData.get("olayTipi") as string;
  const kayitTarihi = new Date(formData.get("kayitTarihi") as string);
  const tohulmalamaYontemi = (formData.get("tohulmalamaYontemi") as string) || null;
  const bogaKupeNo = (formData.get("bogaKupeNo") as string) || null;
  const spermaKodu = (formData.get("spermaKodu") as string) || null;
  const gebelikSonucu = (formData.get("gebelikSonucu") as string) || null;
  const tahminiDogumTarihi = formData.get("tahminiDogumTarihi")
    ? new Date(formData.get("tahminiDogumTarihi") as string)
    : null;
  const gercekDogumTarihi = formData.get("gercekDogumTarihi")
    ? new Date(formData.get("gercekDogumTarihi") as string)
    : null;
  const buzagiKupeNo = (formData.get("buzagiKupeNo") as string) || null;
  const buzagiCinsiyeti = (formData.get("buzagiCinsiyeti") as string) || null;
  const notlar = (formData.get("notlar") as string) || null;

  if (!hayvanId || !olayTipi) return { hata: "Hayvan ve olay tipi zorunludur" };

  await db.uremeKaydi.create({
    data: {
      isletmeId,
      hayvanId,
      olayTipi: olayTipi as any,
      kayitTarihi,
      tohulmalamaYontemi: tohulmalamaYontemi as any,
      bogaKupeNo,
      spermaKodu,
      gebelikSonucu: gebelikSonucu as any,
      tahminiDogumTarihi,
      gercekDogumTarihi,
      buzagiKupeNo,
      buzagiCinsiyeti: buzagiCinsiyeti as any,
      notlar,
      veterinerId: kullanici.id,
    },
  });

  revalidatePath(`/hayvanlar/${hayvanId}`);
  revalidatePath("/ureme");
}
