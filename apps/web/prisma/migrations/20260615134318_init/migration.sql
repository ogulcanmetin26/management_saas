-- CreateEnum
CREATE TYPE "AbonelikPlani" AS ENUM ('ucretsiz', 'temel', 'profesyonel', 'kurumsal');

-- CreateEnum
CREATE TYPE "KullaniciRolu" AS ENUM ('super_admin', 'isletme_sahibi', 'suru_yoneticisi', 'veteriner', 'calisan');

-- CreateEnum
CREATE TYPE "HayvanCinsiyet" AS ENUM ('disi', 'erkek');

-- CreateEnum
CREATE TYPE "HayvanDurum" AS ENUM ('aktif', 'pasif', 'kuruda', 'gebe', 'hasta', 'satildi', 'oldu');

-- CreateEnum
CREATE TYPE "HayvanGirisTipi" AS ENUM ('dogum', 'satin_alma', 'transfer');

-- CreateEnum
CREATE TYPE "HayvanCikisTipi" AS ENUM ('satis', 'kasap', 'olum', 'transfer');

-- CreateEnum
CREATE TYPE "BolmeTipi" AS ENUM ('laktasyon', 'kuru', 'duve', 'buzagi', 'hasta', 'tohumlama', 'genel');

-- CreateEnum
CREATE TYPE "SagimSirasi" AS ENUM ('sabah', 'ogle', 'aksam', 'gece');

-- CreateEnum
CREATE TYPE "SaglikKayitTipi" AS ENUM ('muayene', 'asi', 'ilac', 'ameliyat', 'lab_sonucu', 'gozlem');

-- CreateEnum
CREATE TYPE "AsiDurum" AS ENUM ('planli', 'tamamlandi', 'atildi');

-- CreateEnum
CREATE TYPE "UremeOlayTipi" AS ENUM ('kizginlik', 'tohumlama', 'gebelik_kontrolu', 'dogum', 'kuru_cikisi', 'kuruya_alma');

-- CreateEnum
CREATE TYPE "TohulmalamaYontemi" AS ENUM ('dogal', 'yapay_tohumlama', 'embriyo');

-- CreateEnum
CREATE TYPE "GebelikSonucu" AS ENUM ('gebe', 'gebe_degil', 'belirsiz');

-- CreateEnum
CREATE TYPE "UyariTipi" AS ENUM ('kizginlik', 'hastalik_riski', 'dusuk_verim', 'dogum_yaklasimi', 'asi_zamani', 'kuruda_kalma', 'somatik_hucre', 'yetersiz_beslenme', 'anomali');

-- CreateEnum
CREATE TYPE "UyariOncelik" AS ENUM ('dusuk', 'orta', 'yuksek', 'kritik');

-- CreateEnum
CREATE TYPE "UyariDurum" AS ENUM ('aktif', 'okundu', 'cozuldu', 'yoksayildi');

-- CreateEnum
CREATE TYPE "BildirimKanal" AS ENUM ('uygulama', 'email', 'sms', 'push');

-- CreateEnum
CREATE TYPE "BildirimDurum" AS ENUM ('gonderildi', 'basarisiz', 'okundu');

-- CreateEnum
CREATE TYPE "YemTipi" AS ENUM ('kaba', 'kesif', 'mineral', 'karma');

-- CreateEnum
CREATE TYPE "AiModelAdi" AS ENUM ('kizginlik_tespit', 'mastitis_riski', 'dogum_tahmini', 'verim_anomali', 'genel_saglik');

-- CreateTable
CREATE TABLE "isletmeler" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "vergi_no" TEXT,
    "il" TEXT,
    "ilce" TEXT,
    "adres" TEXT,
    "telefon" TEXT,
    "email" TEXT,
    "logo_url" TEXT,
    "abonelik_plani" "AbonelikPlani" NOT NULL DEFAULT 'ucretsiz',
    "abonelik_bitis" DATE,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncelleme_tarihi" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "isletmeler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kullanicilar" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT,
    "ad" TEXT NOT NULL,
    "soyad" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "sifre_hash" TEXT NOT NULL,
    "rol" "KullaniciRolu" NOT NULL DEFAULT 'calisan',
    "telefon" TEXT,
    "profil_foto_url" TEXT,
    "son_giris" TIMESTAMP(3),
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "email_dogrulanmis" BOOLEAN NOT NULL DEFAULT false,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncelleme_tarihi" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kullanicilar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bolmeler" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "kapasite" INTEGER,
    "tip" "BolmeTipi" NOT NULL DEFAULT 'genel',
    "aciklama" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bolmeler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hayvanlar" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "bolme_id" TEXT,
    "kupe_no" TEXT NOT NULL,
    "rfid_no" TEXT,
    "isim" TEXT,
    "cinsiyet" "HayvanCinsiyet" NOT NULL DEFAULT 'disi',
    "irk" TEXT,
    "renk" TEXT,
    "dogum_tarihi" DATE,
    "anne_id" TEXT,
    "baba_kupe_no" TEXT,
    "giris_tarihi" DATE,
    "giris_tipi" "HayvanGirisTipi",
    "cikis_tarihi" DATE,
    "cikis_tipi" "HayvanCikisTipi",
    "durum" "HayvanDurum" NOT NULL DEFAULT 'aktif',
    "vucut_kondisyon" DECIMAL(3,1),
    "canli_agirlik" DECIMAL(6,1),
    "notlar" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncelleme_tarihi" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hayvanlar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sagim_kayitlari" (
    "id" TEXT NOT NULL,
    "hayvan_id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "sagim_tarihi" DATE NOT NULL,
    "sagim_saati" TIME,
    "sira" "SagimSirasi",
    "miktar_kg" DECIMAL(6,2) NOT NULL,
    "yag_orani" DECIMAL(4,2),
    "protein_orani" DECIMAL(4,2),
    "somatik_hucre" INTEGER,
    "iletkenlik" DECIMAL(5,2),
    "sicaklik" DECIMAL(4,1),
    "kaydeden_id" TEXT,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sagim_kayitlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saglik_kayitlari" (
    "id" TEXT NOT NULL,
    "hayvan_id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "kayit_tarihi" DATE NOT NULL,
    "kayit_tipi" "SaglikKayitTipi" NOT NULL,
    "tani" TEXT,
    "tedavi" TEXT,
    "ilac_adi" TEXT,
    "ilac_dozu" TEXT,
    "ilac_suresi_gun" INTEGER,
    "sut_bekleme_gun" INTEGER,
    "et_bekleme_gun" INTEGER,
    "veteriner_id" TEXT,
    "maliyet" DECIMAL(10,2),
    "notlar" TEXT,
    "ek_dosya_url" TEXT,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saglik_kayitlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asi_takvimi" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "hayvan_id" TEXT,
    "asi_adi" TEXT NOT NULL,
    "planlanan_tarih" DATE NOT NULL,
    "uygulanan_tarih" DATE,
    "durum" "AsiDurum" NOT NULL DEFAULT 'planli',
    "veteriner_id" TEXT,
    "notlar" TEXT,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asi_takvimi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ureme_kayitlari" (
    "id" TEXT NOT NULL,
    "hayvan_id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "kayit_tarihi" DATE NOT NULL,
    "olay_tipi" "UremeOlayTipi" NOT NULL,
    "tohumlama_yontemi" "TohulmalamaYontemi",
    "boga_kupe_no" TEXT,
    "sperma_kodu" TEXT,
    "gebelik_sonucu" "GebelikSonucu",
    "tahmini_dogum_tarihi" DATE,
    "gercek_dogum_tarihi" DATE,
    "buzagi_kupe_no" TEXT,
    "buzagi_cinsiyeti" "HayvanCinsiyet",
    "buzagi_agirligi" DECIMAL(5,1),
    "komplikasyon" TEXT,
    "veteriner_id" TEXT,
    "notlar" TEXT,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ureme_kayitlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_tahminleri" (
    "id" TEXT NOT NULL,
    "hayvan_id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "tahmin_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "model_adi" "AiModelAdi" NOT NULL,
    "skor" DECIMAL(5,4) NOT NULL,
    "detay" JSONB,
    "gerceklesti" BOOLEAN,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_tahminleri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uyarilar" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "hayvan_id" TEXT,
    "tahmin_id" TEXT,
    "uyari_tipi" "UyariTipi" NOT NULL,
    "oncelik" "UyariOncelik" NOT NULL,
    "baslik" TEXT NOT NULL,
    "aciklama" TEXT,
    "ai_skoru" DECIMAL(5,4),
    "durum" "UyariDurum" NOT NULL DEFAULT 'aktif',
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cozum_tarihi" TIMESTAMP(3),
    "cozum_notu" TEXT,
    "cozum_yapan_id" TEXT,

    CONSTRAINT "uyarilar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bildirim_loglari" (
    "id" TEXT NOT NULL,
    "uyari_id" TEXT NOT NULL,
    "kullanici_id" TEXT NOT NULL,
    "kanal" "BildirimKanal" NOT NULL,
    "gonderim_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "durum" "BildirimDurum" NOT NULL DEFAULT 'gonderildi',
    "hata_mesaji" TEXT,

    CONSTRAINT "bildirim_loglari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bildirim_tercihleri" (
    "id" TEXT NOT NULL,
    "kullanici_id" TEXT NOT NULL,
    "email_aktif" BOOLEAN NOT NULL DEFAULT true,
    "push_aktif" BOOLEAN NOT NULL DEFAULT true,
    "sms_aktif" BOOLEAN NOT NULL DEFAULT false,
    "sakin_baslangic" TIME,
    "sakin_bitis" TIME,
    "min_oncelik" "UyariOncelik" NOT NULL DEFAULT 'dusuk',
    "sakin_min_oncelik" "UyariOncelik" NOT NULL DEFAULT 'kritik',

    CONSTRAINT "bildirim_tercihleri_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "yem_stogu" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "yem_adi" TEXT NOT NULL,
    "yem_tipi" "YemTipi" NOT NULL,
    "miktar_kg" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "birim_fiyat" DECIMAL(10,2),
    "kritik_stok_kg" DECIMAL(10,2),
    "son_guncelleme" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "yem_stogu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "beslenme_kayitlari" (
    "id" TEXT NOT NULL,
    "isletme_id" TEXT NOT NULL,
    "yem_id" TEXT NOT NULL,
    "bolme_id" TEXT,
    "hayvan_id" TEXT,
    "kayit_tarihi" DATE NOT NULL,
    "miktar_kg" DECIMAL(8,2) NOT NULL,
    "kaydeden_id" TEXT,
    "olusturma_tarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "beslenme_kayitlari_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "isletmeler_vergi_no_key" ON "isletmeler"("vergi_no");

-- CreateIndex
CREATE UNIQUE INDEX "kullanicilar_email_key" ON "kullanicilar"("email");

-- CreateIndex
CREATE UNIQUE INDEX "hayvanlar_isletme_id_kupe_no_key" ON "hayvanlar"("isletme_id", "kupe_no");

-- CreateIndex
CREATE INDEX "sagim_kayitlari_hayvan_id_sagim_tarihi_idx" ON "sagim_kayitlari"("hayvan_id", "sagim_tarihi" DESC);

-- CreateIndex
CREATE INDEX "sagim_kayitlari_isletme_id_sagim_tarihi_idx" ON "sagim_kayitlari"("isletme_id", "sagim_tarihi" DESC);

-- CreateIndex
CREATE INDEX "saglik_kayitlari_hayvan_id_kayit_tarihi_idx" ON "saglik_kayitlari"("hayvan_id", "kayit_tarihi" DESC);

-- CreateIndex
CREATE INDEX "ureme_kayitlari_hayvan_id_kayit_tarihi_idx" ON "ureme_kayitlari"("hayvan_id", "kayit_tarihi" DESC);

-- CreateIndex
CREATE INDEX "ai_tahminleri_hayvan_id_model_adi_tahmin_tarihi_idx" ON "ai_tahminleri"("hayvan_id", "model_adi", "tahmin_tarihi" DESC);

-- CreateIndex
CREATE INDEX "ai_tahminleri_isletme_id_tahmin_tarihi_idx" ON "ai_tahminleri"("isletme_id", "tahmin_tarihi" DESC);

-- CreateIndex
CREATE INDEX "uyarilar_isletme_id_durum_olusturma_tarihi_idx" ON "uyarilar"("isletme_id", "durum", "olusturma_tarihi" DESC);

-- CreateIndex
CREATE INDEX "uyarilar_hayvan_id_olusturma_tarihi_idx" ON "uyarilar"("hayvan_id", "olusturma_tarihi" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "bildirim_tercihleri_kullanici_id_key" ON "bildirim_tercihleri"("kullanici_id");

-- CreateIndex
CREATE UNIQUE INDEX "yem_stogu_isletme_id_yem_adi_key" ON "yem_stogu"("isletme_id", "yem_adi");

-- AddForeignKey
ALTER TABLE "kullanicilar" ADD CONSTRAINT "kullanicilar_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bolmeler" ADD CONSTRAINT "bolmeler_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hayvanlar" ADD CONSTRAINT "hayvanlar_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hayvanlar" ADD CONSTRAINT "hayvanlar_bolme_id_fkey" FOREIGN KEY ("bolme_id") REFERENCES "bolmeler"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hayvanlar" ADD CONSTRAINT "hayvanlar_anne_id_fkey" FOREIGN KEY ("anne_id") REFERENCES "hayvanlar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sagim_kayitlari" ADD CONSTRAINT "sagim_kayitlari_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sagim_kayitlari" ADD CONSTRAINT "sagim_kayitlari_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sagim_kayitlari" ADD CONSTRAINT "sagim_kayitlari_kaydeden_id_fkey" FOREIGN KEY ("kaydeden_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saglik_kayitlari" ADD CONSTRAINT "saglik_kayitlari_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saglik_kayitlari" ADD CONSTRAINT "saglik_kayitlari_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saglik_kayitlari" ADD CONSTRAINT "saglik_kayitlari_veteriner_id_fkey" FOREIGN KEY ("veteriner_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asi_takvimi" ADD CONSTRAINT "asi_takvimi_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asi_takvimi" ADD CONSTRAINT "asi_takvimi_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asi_takvimi" ADD CONSTRAINT "asi_takvimi_veteriner_id_fkey" FOREIGN KEY ("veteriner_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ureme_kayitlari" ADD CONSTRAINT "ureme_kayitlari_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ureme_kayitlari" ADD CONSTRAINT "ureme_kayitlari_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ureme_kayitlari" ADD CONSTRAINT "ureme_kayitlari_veteriner_id_fkey" FOREIGN KEY ("veteriner_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_tahminleri" ADD CONSTRAINT "ai_tahminleri_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_tahminleri" ADD CONSTRAINT "ai_tahminleri_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uyarilar" ADD CONSTRAINT "uyarilar_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uyarilar" ADD CONSTRAINT "uyarilar_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uyarilar" ADD CONSTRAINT "uyarilar_tahmin_id_fkey" FOREIGN KEY ("tahmin_id") REFERENCES "ai_tahminleri"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "uyarilar" ADD CONSTRAINT "uyarilar_cozum_yapan_id_fkey" FOREIGN KEY ("cozum_yapan_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim_loglari" ADD CONSTRAINT "bildirim_loglari_uyari_id_fkey" FOREIGN KEY ("uyari_id") REFERENCES "uyarilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim_loglari" ADD CONSTRAINT "bildirim_loglari_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bildirim_tercihleri" ADD CONSTRAINT "bildirim_tercihleri_kullanici_id_fkey" FOREIGN KEY ("kullanici_id") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "yem_stogu" ADD CONSTRAINT "yem_stogu_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beslenme_kayitlari" ADD CONSTRAINT "beslenme_kayitlari_isletme_id_fkey" FOREIGN KEY ("isletme_id") REFERENCES "isletmeler"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beslenme_kayitlari" ADD CONSTRAINT "beslenme_kayitlari_yem_id_fkey" FOREIGN KEY ("yem_id") REFERENCES "yem_stogu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beslenme_kayitlari" ADD CONSTRAINT "beslenme_kayitlari_bolme_id_fkey" FOREIGN KEY ("bolme_id") REFERENCES "bolmeler"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beslenme_kayitlari" ADD CONSTRAINT "beslenme_kayitlari_hayvan_id_fkey" FOREIGN KEY ("hayvan_id") REFERENCES "hayvanlar"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "beslenme_kayitlari" ADD CONSTRAINT "beslenme_kayitlari_kaydeden_id_fkey" FOREIGN KEY ("kaydeden_id") REFERENCES "kullanicilar"("id") ON DELETE SET NULL ON UPDATE CASCADE;
