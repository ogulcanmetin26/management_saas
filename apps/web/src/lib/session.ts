import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import type { OturumKullanici } from "@/lib/auth-types";
import "@/lib/auth-types";

export async function oturumAl(): Promise<OturumKullanici> {
  const session = await auth();
  if (!session?.kullanici) {
    redirect("/giris");
  }
  return session.kullanici;
}

export async function isletmeIdAl(): Promise<string> {
  const kullanici = await oturumAl();
  if (!kullanici.isletmeId) {
    throw new Error("İşletme bulunamadı");
  }
  return kullanici.isletmeId;
}
