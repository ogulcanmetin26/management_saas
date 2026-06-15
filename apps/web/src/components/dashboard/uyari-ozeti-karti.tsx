import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { kadarFormat } from "@/lib/date-utils";
import { UYARI_TIP_LABEL, UYARI_ONCELIK_LABEL } from "@/lib/constants";
import type { Uyari, Hayvan } from "@prisma/client";

type UyariWithHayvan = Uyari & { hayvan: Pick<Hayvan, "kupeNo" | "isim"> | null };

const ONCELIK_VARIANT: Record<string, string> = {
  kritik: "destructive",
  yuksek: "default",
  orta: "secondary",
  dusuk: "outline",
};

const ONCELIK_COLOR: Record<string, string> = {
  kritik: "border-l-destructive",
  yuksek: "border-l-orange-500",
  orta: "border-l-yellow-500",
  dusuk: "border-l-muted-foreground",
};

interface UyariOzetiKartiProps {
  uyarilar: UyariWithHayvan[];
  toplamSayi: number;
}

export function UyariOzetiKarti({ uyarilar, toplamSayi }: UyariOzetiKartiProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          Uyarı Merkezi
          {toplamSayi > 0 && (
            <Badge variant="secondary">{toplamSayi}</Badge>
          )}
        </CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/uyarilar">
            Tümünü Gör <ArrowRight className="ml-1 h-3 w-3" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {uyarilar.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            Aktif uyarı bulunmuyor
          </div>
        ) : (
          uyarilar.map((uyari) => (
            <Link
              key={uyari.id}
              href={`/uyarilar/${uyari.id}`}
              className={cn(
                "block border-l-4 rounded-r-lg px-3 py-2.5 bg-muted/40 hover:bg-muted transition-colors",
                ONCELIK_COLOR[uyari.oncelik]
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{uyari.baslik}</p>
                  {uyari.hayvan && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      #{uyari.hayvan.kupeNo}
                      {uyari.hayvan.isim && ` — ${uyari.hayvan.isim}`}
                    </p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <Badge
                    variant={ONCELIK_VARIANT[uyari.oncelik] as any}
                    className="text-xs h-5"
                  >
                    {UYARI_ONCELIK_LABEL[uyari.oncelik]}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">
                    {kadarFormat(uyari.olusturmaTarihi)}
                  </span>
                </div>
              </div>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
