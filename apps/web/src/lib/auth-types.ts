export type KullaniciRoluType =
  | "super_admin"
  | "isletme_sahibi"
  | "suru_yoneticisi"
  | "veteriner"
  | "calisan";

export interface OturumKullanici {
  id: string;
  email: string;
  ad: string;
  soyad: string;
  rol: KullaniciRoluType;
  isletmeId: string | null;
  isletmeAd: string | null;
}

declare module "next-auth" {
  interface Session {
    kullanici: OturumKullanici;
  }
}
