"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ROLLER_LABEL } from "@/lib/constants";
import type { OturumKullanici } from "@/lib/auth-types";

interface KullaniciRow {
  id: string;
  ad: string;
  soyad: string;
  email: string;
  rol: string;
  olusturmaTarihi: Date;
}

interface Props {
  kullanicilar: KullaniciRow[];
  mevcutKullanici: OturumKullanici;
}

const ROL_VARIANT: Record<string, string> = {
  super_admin: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  isletme_sahibi: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  suru_yoneticisi: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  veteriner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  calisan: "bg-muted text-muted-foreground",
};

export function KullanicilarListesi({ kullanicilar, mevcutKullanici }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Kullanıcılar ({kullanicilar.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y">
          {kullanicilar.map((k) => (
            <div key={k.id} className="flex items-center justify-between py-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{k.ad} {k.soyad}</span>
                  {k.id === mevcutKullanici.id && (
                    <span className="text-xs text-muted-foreground">(sen)</span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">{k.email}</div>
              </div>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${ROL_VARIANT[k.rol] ?? ROL_VARIANT.calisan}`}>
                {ROLLER_LABEL[k.rol] ?? k.rol}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
