export const HAYVAN_IRKLARI = [
  "Holstein",
  "Simental",
  "Jersey",
  "Brown Swiss",
  "Montafon",
  "Esmer",
  "Yerli Kara",
  "Siyah Alaca",
  "Sarı Alaca",
  "Diğer",
] as const;

export const ROLLER_LABEL: Record<string, string> = {
  super_admin: "Süper Admin",
  isletme_sahibi: "İşletme Sahibi",
  suru_yoneticisi: "Sürü Yöneticisi",
  veteriner: "Veteriner Hekim",
  calisan: "Çiftlik Çalışanı",
};

export const HAYVAN_DURUM_LABEL: Record<string, string> = {
  aktif: "Aktif",
  pasif: "Pasif",
  kuruda: "Kuruda",
  gebe: "Gebe",
  hasta: "Hasta",
  satildi: "Satıldı",
  oldu: "Öldü",
};

export const BOLME_TIP_LABEL: Record<string, string> = {
  laktasyon: "Laktasyon",
  kuru: "Kuru",
  duve: "Düve",
  buzagi: "Buzağı",
  hasta: "Hasta",
  tohumlama: "Tohumlama",
  genel: "Genel",
};

export const UYARI_ONCELIK_LABEL: Record<string, string> = {
  dusuk: "Düşük",
  orta: "Orta",
  yuksek: "Yüksek",
  kritik: "Kritik",
};

export const UYARI_TIP_LABEL: Record<string, string> = {
  kizginlik: "Kızgınlık",
  hastalik_riski: "Hastalık Riski",
  dusuk_verim: "Düşük Verim",
  dogum_yaklasimi: "Doğum Yaklaşıyor",
  asi_zamani: "Aşı Zamanı",
  kuruda_kalma: "Kuruda Kalma",
  somatik_hucre: "Yüksek SCC",
  yetersiz_beslenme: "Yetersiz Beslenme",
  anomali: "Anomali",
};

export const SAGIM_SIRASI_LABEL: Record<string, string> = {
  sabah: "Sabah",
  ogle: "Öğle",
  aksam: "Akşam",
  gece: "Gece",
};

export const PAGINATION_LIMIT = 25;
