"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";
import { izinKontrol } from "@/lib/permissions";

const HayvanSchema = z.object({
  kupeNo: z.string().min(1, "Küpe no zorunlu"),
  isim: z.string().optional(),
  irk: z.string().optional(),
  cinsiyet: z.enum(["disi", "erkek"]),
  dogumTarihi: z.string().optional(),
  girisTarihi: z.string().min(1, "Giriş tarihi zorunlu"),
  girisTipi: z.enum(["dogum", "satin_alma", "transfer"]),
  bolmeId: z.string().optional(),
  durum: z.enum(["aktif", "pasif", "kuruda", "gebe", "hasta"]).default("aktif"),
  canliAgirlik: z.string().optional(),
  notlar: z.string().optional(),
});

export async function hayvanEkle(formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "hayvanlar", "create");

  const veri = HayvanSchema.parse({
    kupeNo: formData.get("kupeNo"),
    isim: formData.get("isim") || undefined,
    irk: formData.get("irk") || undefined,
    cinsiyet: formData.get("cinsiyet"),
    dogumTarihi: formData.get("dogumTarihi") || undefined,
    girisTarihi: formData.get("girisTarihi"),
    girisTipi: formData.get("girisTipi"),
    bolmeId: formData.get("bolmeId") || undefined,
    durum: formData.get("durum") || "aktif",
    canliAgirlik: formData.get("agirlik") || undefined,
    notlar: formData.get("notlar") || undefined,
  });

  const hayvan = await db.hayvan.create({
    data: {
      isletmeId: kullanici.isletmeId!,
      kupeNo: veri.kupeNo,
      isim: veri.isim,
      irk: veri.irk,
      cinsiyet: veri.cinsiyet,
      dogumTarihi: veri.dogumTarihi ? new Date(veri.dogumTarihi) : null,
      girisTarihi: new Date(veri.girisTarihi),
      girisTipi: veri.girisTipi,
      bolmeId: veri.bolmeId || null,
      durum: veri.durum,
      canliAgirlik: veri.canliAgirlik ? parseFloat(veri.canliAgirlik) : null,
      notlar: veri.notlar,
    },
  });

  revalidatePath("/hayvanlar");
  redirect(`/hayvanlar/${hayvan.id}`);
}

export async function hayvanGuncelle(id: string, formData: FormData) {
  const kullanici = await oturumAl();
  izinKontrol(kullanici.rol, "hayvanlar", "update");

  const veri = HayvanSchema.parse({
    kupeNo: formData.get("kupeNo"),
    isim: formData.get("isim") || undefined,
    irk: formData.get("irk") || undefined,
    cinsiyet: formData.get("cinsiyet"),
    dogumTarihi: formData.get("dogumTarihi") || undefined,
    girisTarihi: formData.get("girisTarihi"),
    girisTipi: formData.get("girisTipi"),
    bolmeId: formData.get("bolmeId") || undefined,
    durum: formData.get("durum") || "aktif",
    canliAgirlik: formData.get("agirlik") || undefined,
    notlar: formData.get("notlar") || undefined,
  });

  await db.hayvan.update({
    where: { id, isletmeId: kullanici.isletmeId! },
    data: {
      kupeNo: veri.kupeNo,
      isim: veri.isim,
      irk: veri.irk,
      cinsiyet: veri.cinsiyet,
      dogumTarihi: veri.dogumTarihi ? new Date(veri.dogumTarihi) : null,
      girisTarihi: new Date(veri.girisTarihi),
      girisTipi: veri.girisTipi,
      bolmeId: veri.bolmeId || null,
      durum: veri.durum,
      canliAgirlik: veri.canliAgirlik ? parseFloat(veri.canliAgirlik) : null,
      notlar: veri.notlar,
    },
  });

  revalidatePath(`/hayvanlar/${id}`);
  revalidatePath("/hayvanlar");
  redirect(`/hayvanlar/${id}`);
}
