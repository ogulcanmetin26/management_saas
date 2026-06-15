"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { kadarFormat } from "@/lib/date-utils";
import { UYARI_TIP_LABEL, UYARI_ONCELIK_LABEL } from "@/lib/constants";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Uyari, Hayvan, UyariDurum, UyariOncelik } from "@prisma/client";

type UyariWithHayvan = Uyari & { hayvan: Pick<Hayvan, "kupeNo" | "isim"> | null };

interface OzetSayilari {
  kritik: number;
  yuksek: number;
  orta: number;
  dusuk: number;
}

interface UyariListesiProps {
  uyarilar: UyariWithHayvan[];
  toplam: number;
  sayfa: number;
  limit: number;
  secilenDurum: UyariDurum;
  secilenOncelik?: UyariOncelik;
  ozet: OzetSayilari;
}

const ONCELIK_RENK: Record<string, string> = {
  kritik: "border-l-destructive bg-destructive/5",
  yuksek: "border-l-orange-500 bg-orange-500/5",
  orta: "border-l-yellow-500 bg-yellow-500/5",
  dusuk: "border-l-slate-400",
};

const ONCELIK_BADGE: Record<string, "destructive" | "default" | "secondary" | "outline"> = {
  kritik: "destructive",
  yuksek: "default",
  orta: "secondary",
  dusuk: "outline",
};

export function UyariListesi({
  uyarilar,
  toplam,
  sayfa,
  limit,
  secilenDurum,
  ozet,
}: UyariListesiProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function durumDegistir(durum: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("durum", durum);
    params.delete("sayfa");
    router.push(`?${params.toString()}`);
  }

  function sayfaDegistir(yeniSayfa: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sayfa", String(yeniSayfa));
    router.push(`?${params.toString()}`);
  }

  const toplamSayfa = Math.ceil(toplam / limit);

  return (
    <div className="space-y-4">
      {/* Öncelik özeti */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Kritik", count: ozet.kritik, color: "text-destructive" },
          { label: "Yüksek", count: ozet.yuksek, color: "text-orange-500" },
          { label: "Orta", count: ozet.orta, color: "text-yellow-600" },
          { label: "Düşük", count: ozet.dusuk, color: "text-muted-foreground" },
        ].map((item) => (
          <Card key={item.label} className="p-3">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={cn("text-xl font-bold", item.color)}>{item.count}</p>
          </Card>
        ))}
      </div>

      {/* Durum tabs */}
      <Tabs value={secilenDurum} onValueChange={durumDegistir}>
        <TabsList>
          <TabsTrigger value="aktif">Aktif</TabsTrigger>
          <TabsTrigger value="okundu">Okundu</TabsTrigger>
          <TabsTrigger value="cozuldu">Çözüldü</TabsTrigger>
          <TabsTrigger value="yoksayildi">Yoksayıldı</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Liste */}
      <div className="space-y-2">
        {uyarilar.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              Bu kategoride uyarı bulunmuyor
            </CardContent>
          </Card>
        ) : (
          uyarilar.map((uyari) => (
            <Link key={uyari.id} href={`/uyarilar/${uyari.id}`} className="block">
              <Card
                className={cn(
                  "border-l-4 transition-colors hover:shadow-sm",
                  ONCELIK_RENK[uyari.oncelik]
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-muted-foreground font-medium">
                          {UYARI_TIP_LABEL[uyari.uyariTipi]}
                        </span>
                        {uyari.hayvan && (
                          <span className="text-xs text-muted-foreground">
                            • #{uyari.hayvan.kupeNo}
                            {uyari.hayvan.isim && ` ${uyari.hayvan.isim}`}
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-sm mt-0.5">{uyari.baslik}</p>
                      {uyari.aciklama && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {uyari.aciklama}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <Badge variant={ONCELIK_BADGE[uyari.oncelik]} className="text-xs">
                        {UYARI_ONCELIK_LABEL[uyari.oncelik]}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                        {kadarFormat(uyari.olusturmaTarihi)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      {/* Pagination */}
      {toplamSayfa > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {toplam} uyarıdan {(sayfa - 1) * limit + 1}–{Math.min(sayfa * limit, toplam)} arası
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={sayfa <= 1}
              onClick={() => sayfaDegistir(sayfa - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={sayfa >= toplamSayfa}
              onClick={() => sayfaDegistir(sayfa + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
