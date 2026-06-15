import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seed verisi yükleniyor...");

  // Demo işletme
  const isletme = await prisma.isletme.upsert({
    where: { vergiNo: "1234567890" },
    update: {},
    create: {
      ad: "Demo Çiftlik",
      vergiNo: "1234567890",
      il: "Ankara",
      ilce: "Polatlı",
      telefon: "0312 000 00 00",
      email: "demo@demociftlik.com",
      abonelikPlani: "profesyonel",
    },
  });

  // Bölmeler
  const bolmeler = await Promise.all([
    prisma.bolme.upsert({
      where: { id: "bolme-laktasyon-1" },
      update: {},
      create: {
        id: "bolme-laktasyon-1",
        isletmeId: isletme.id,
        ad: "Laktasyon Barınağı A",
        tip: "laktasyon",
        kapasite: 120,
      },
    }),
    prisma.bolme.upsert({
      where: { id: "bolme-kuru-1" },
      update: {},
      create: {
        id: "bolme-kuru-1",
        isletmeId: isletme.id,
        ad: "Kuru İnek Barınağı",
        tip: "kuru",
        kapasite: 30,
      },
    }),
    prisma.bolme.upsert({
      where: { id: "bolme-buzagi-1" },
      update: {},
      create: {
        id: "bolme-buzagi-1",
        isletmeId: isletme.id,
        ad: "Buzağı Yurdu",
        tip: "buzagi",
        kapasite: 40,
      },
    }),
  ]);

  // Admin kullanıcı
  const sifreHash = await hash("demo1234", 12);

  const admin = await prisma.kullanici.upsert({
    where: { email: "admin@demociftlik.com" },
    update: {},
    create: {
      isletmeId: isletme.id,
      ad: "Ahmet",
      soyad: "Demo",
      email: "admin@demociftlik.com",
      sifreHash,
      rol: "isletme_sahibi",
      emailDogrulanmis: true,
    },
  });

  // Veteriner
  await prisma.kullanici.upsert({
    where: { email: "vet@demociftlik.com" },
    update: {},
    create: {
      isletmeId: isletme.id,
      ad: "Ayşe",
      soyad: "Veteriner",
      email: "vet@demociftlik.com",
      sifreHash,
      rol: "veteriner",
      emailDogrulanmis: true,
    },
  });

  // Demo hayvanlar
  const hayvanlar = [
    { kupeNo: "TR-001", isim: "BEYAZ", irk: "Holstein", durum: "aktif" as const },
    { kupeNo: "TR-002", isim: "KARABAŞ", irk: "Holstein", durum: "gebe" as const },
    { kupeNo: "TR-003", isim: "SARMA", irk: "Simental", durum: "aktif" as const },
    { kupeNo: "TR-004", isim: "HURI", irk: "Jersey", durum: "kuruda" as const },
    { kupeNo: "TR-005", isim: "PAMUQ", irk: "Holstein", durum: "hasta" as const },
  ];

  for (const h of hayvanlar) {
    await prisma.hayvan.upsert({
      where: { isletmeId_kupeNo: { isletmeId: isletme.id, kupeNo: h.kupeNo } },
      update: {},
      create: {
        isletmeId: isletme.id,
        bolmeId: bolmeler[0].id,
        kupeNo: h.kupeNo,
        isim: h.isim,
        cinsiyet: "disi",
        irk: h.irk,
        durum: h.durum,
        dogumTarihi: new Date("2021-03-15"),
        girisTarihi: new Date("2021-03-15"),
        girisTipi: "dogum",
      },
    });
  }

  // Demo uyarı
  const beyaz = await prisma.hayvan.findFirst({
    where: { isletmeId: isletme.id, kupeNo: "TR-005" },
  });

  if (beyaz) {
    await prisma.uyari.upsert({
      where: { id: "uyari-demo-1" },
      update: {},
      create: {
        id: "uyari-demo-1",
        isletmeId: isletme.id,
        hayvanId: beyaz.id,
        uyariTipi: "hastalik_riski",
        oncelik: "kritik",
        baslik: "#TR-005 PAMUQ — Yüksek Mastitis Riski",
        aciklama: "Son 3 günlük SCC ortalaması 480.000 hücre/mL. Veteriner kontrolü önerilir.",
        aiSkoru: 0.85,
        durum: "aktif",
      },
    });
  }

  console.log("✅ Seed tamamlandı.");
  console.log(`   İşletme: ${isletme.ad}`);
  console.log(`   Giriş: admin@demociftlik.com / demo1234`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
