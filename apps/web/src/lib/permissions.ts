import type { KullaniciRolu } from "@prisma/client";

type Kaynak =
  | "hayvanlar"
  | "sagim"
  | "saglik"
  | "ureme"
  | "beslenme"
  | "yem_stogu"
  | "uyarilar"
  | "ai"
  | "raporlar"
  | "ayarlar_isletme"
  | "ayarlar_kullanicilar"
  | "ayarlar_bolmeler"
  | "ayarlar_bildirimler";

type Eylem = "create" | "read" | "update" | "delete";

type IzinMatrisi = Record<Kaynak, Partial<Record<KullaniciRolu, Eylem[]>>>;

const IZINLER: IzinMatrisi = {
  hayvanlar: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["read"],
    calisan: ["read"],
  },
  sagim: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["read"],
    calisan: ["create", "read"],
  },
  saglik: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read"],
    veteriner: ["create", "read", "update", "delete"],
    calisan: [],
  },
  ureme: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["create", "read", "update", "delete"],
    calisan: ["read"],
  },
  beslenme: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["read"],
    calisan: ["create", "read"],
  },
  yem_stogu: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: [],
    calisan: ["read"],
  },
  uyarilar: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["create", "read", "update", "delete"],
    calisan: ["read"],
  },
  ai: {
    super_admin: ["read"],
    isletme_sahibi: ["read"],
    suru_yoneticisi: ["read"],
    veteriner: ["read"],
    calisan: [],
  },
  raporlar: {
    super_admin: ["read"],
    isletme_sahibi: ["read"],
    suru_yoneticisi: ["read"],
    veteriner: ["read"],
    calisan: [],
  },
  ayarlar_isletme: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: [],
    veteriner: [],
    calisan: [],
  },
  ayarlar_kullanicilar: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: [],
    veteriner: [],
    calisan: [],
  },
  ayarlar_bolmeler: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: [],
    calisan: [],
  },
  ayarlar_bildirimler: {
    super_admin: ["create", "read", "update", "delete"],
    isletme_sahibi: ["create", "read", "update", "delete"],
    suru_yoneticisi: ["create", "read", "update", "delete"],
    veteriner: ["create", "read", "update", "delete"],
    calisan: ["create", "read", "update", "delete"],
  },
};

export function izinVar(
  rol: KullaniciRolu,
  kaynak: Kaynak,
  eylem: Eylem
): boolean {
  if (rol === "super_admin") return true;
  const izinler = IZINLER[kaynak]?.[rol] ?? [];
  return izinler.includes(eylem);
}

export class YetkiHatasi extends Error {
  constructor(kaynak: Kaynak, eylem: Eylem) {
    super(`Bu işlem için yetkiniz yok: ${kaynak}/${eylem}`);
    this.name = "YetkiHatasi";
  }
}

export function izinKontrol(
  rol: KullaniciRolu,
  kaynak: Kaynak,
  eylem: Eylem
): void {
  if (!izinVar(rol, kaynak, eylem)) {
    throw new YetkiHatasi(kaynak, eylem);
  }
}
