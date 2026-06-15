import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ProfilFormu } from "@/components/profil/profil-formu";
import { SifreFormu } from "@/components/profil/sifre-formu";
import { tarihFormat } from "@/lib/date-utils";

export const metadata: Metadata = { title: "Profilim" };

const ROL_LABEL: Record<string, string> = {
  super_admin: "Süper Admin",
  isletme_sahibi: "İşletme Sahibi",
  suru_yoneticisi: "Sürü Yöneticisi",
  veteriner: "Veteriner",
  calisan: "Çalışan",
};

export default async function ProfilSayfasi() {
  const session = await auth();
  const kullaniciId = session!.kullanici.id;

  const kullanici = await db.kullanici.findUnique({
    where: { id: kullaniciId },
    select: {
      id: true,
      ad: true,
      soyad: true,
      email: true,
      telefon: true,
      rol: true,
      sonGiris: true,
      olusturmaTarihi: true,
      isletme: { select: { ad: true } },
    },
  });

  if (!kullanici) return null;

  const initials = `${kullanici.ad[0]}${kullanici.soyad[0]}`.toUpperCase();

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Profilim" description="Hesap bilgilerinizi yönetin" />

      {/* Profil özeti */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">{kullanici.ad} {kullanici.soyad}</h2>
              <p className="text-sm text-muted-foreground">{kullanici.email}</p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <Badge variant="secondary">{ROL_LABEL[kullanici.rol] ?? kullanici.rol}</Badge>
                {kullanici.isletme && (
                  <span className="text-xs text-muted-foreground">{kullanici.isletme.ad}</span>
                )}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Son Giriş</p>
              <p className="font-medium">{kullanici.sonGiris ? tarihFormat(kullanici.sonGiris, "d MMM yyyy HH:mm") : "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Kayıt Tarihi</p>
              <p className="font-medium">{tarihFormat(kullanici.olusturmaTarihi)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <ProfilFormu
        ad={kullanici.ad}
        soyad={kullanici.soyad}
        email={kullanici.email}
        telefon={kullanici.telefon}
      />

      <SifreFormu />
    </div>
  );
}
