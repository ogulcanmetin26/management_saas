"use server";

import { hash, compare } from "bcryptjs";
import { db } from "@/lib/db";
import { oturumAl } from "@/lib/session";

export async function profilGuncelle(formData: FormData) {
  const kullanici = await oturumAl();

  const ad = (formData.get("ad") as string)?.trim();
  const soyad = (formData.get("soyad") as string)?.trim();
  const telefon = (formData.get("telefon") as string)?.trim() || null;

  if (!ad || !soyad) return { hata: "Ad ve soyad zorunludur" };

  await db.kullanici.update({
    where: { id: kullanici.id },
    data: { ad, soyad, telefon },
  });

  return { basari: true };
}

export async function sifreDegistir(formData: FormData) {
  const kullanici = await oturumAl();

  const mevcutSifre = formData.get("mevcutSifre") as string;
  const yeniSifre = formData.get("yeniSifre") as string;
  const yeniSifreTekrar = formData.get("yeniSifreTekrar") as string;

  if (!mevcutSifre || !yeniSifre || !yeniSifreTekrar) {
    return { hata: "Tüm alanlar zorunludur" };
  }
  if (yeniSifre.length < 8) {
    return { hata: "Yeni şifre en az 8 karakter olmalıdır" };
  }
  if (yeniSifre !== yeniSifreTekrar) {
    return { hata: "Yeni şifreler eşleşmiyor" };
  }

  const dbKullanici = await db.kullanici.findUnique({ where: { id: kullanici.id } });
  if (!dbKullanici) return { hata: "Kullanıcı bulunamadı" };

  const dogru = await compare(mevcutSifre, dbKullanici.sifreHash);
  if (!dogru) return { hata: "Mevcut şifre yanlış" };

  const yeniHash = await hash(yeniSifre, 12);
  await db.kullanici.update({
    where: { id: kullanici.id },
    data: { sifreHash: yeniHash },
  });

  return { basari: true };
}
