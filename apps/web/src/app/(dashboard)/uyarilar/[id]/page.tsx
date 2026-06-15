import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UyariEylemler } from "@/components/uyarilar/uyari-eylemler";
import { tarihSaatFormat } from "@/lib/date-utils";
import { UYARI_TIP_LABEL, UYARI_ONCELIK_LABEL } from "@/lib/constants";
import { ArrowLeft, ExternalLink, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Uyarı Detayı" };

const DURUM_RENK: Record<string, string> = {
  aktif: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  okundu: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  cozuldu: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  yoksayildi: "bg-muted text-muted-foreground",
};

const DURUM_LABEL: Record<string, string> = {
  aktif: "Aktif",
  okundu: "Okundu",
  cozuldu: "Çözüldü",
  yoksayildi: "Yoksayıldı",
};

const ONCELIK_BADGE: Record<string, "destructive" | "default" | "secondary" | "outline"> = {
  kritik: "destructive",
  yuksek: "default",
  orta: "secondary",
  dusuk: "outline",
};

export default async function UyariDetaySayfasi({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;
  const { id } = await params;

  const uyari = await db.uyari.findUnique({
    where: { id, isletmeId },
    include: {
      hayvan: {
        select: {
          id: true,
          kupeNo: true,
          isim: true,
          irk: true,
          durum: true,
        },
      },
    },
  });

  if (!uyari) notFound();

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" asChild className="gap-1.5">
          <Link href="/uyarilar">
            <ArrowLeft className="h-4 w-4" />Uyarılar
          </Link>
        </Button>
      </div>

      <PageHeader
        title={uyari.baslik}
        description={UYARI_TIP_LABEL[uyari.uyariTipi] ?? uyari.uyariTipi}
      />

      {/* Durum ve öncelik */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium", DURUM_RENK[uyari.durum])}>
          {uyari.durum === "cozuldu" && <CheckCircle2 className="h-4 w-4" />}
          {uyari.durum === "aktif" && <AlertTriangle className="h-4 w-4" />}
          {uyari.durum === "okundu" && <Clock className="h-4 w-4" />}
          {DURUM_LABEL[uyari.durum]}
        </span>
        <Badge variant={ONCELIK_BADGE[uyari.oncelik]}>
          {UYARI_ONCELIK_LABEL[uyari.oncelik]} Öncelik
        </Badge>
        {uyari.aiSkoru && (
          <span className="text-sm text-muted-foreground">
            AI Güven: %{(Number(uyari.aiSkoru) * 100).toFixed(0)}
          </span>
        )}
      </div>

      {/* Detay kartı */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Uyarı Detayları</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {uyari.aciklama && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Açıklama</p>
              <p className="text-sm">{uyari.aciklama}</p>
            </div>
          )}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Oluşturulma</dt>
              <dd className="font-medium">{tarihSaatFormat(uyari.olusturmaTarihi)}</dd>
            </div>
            {uyari.cozumTarihi && (
              <div>
                <dt className="text-xs text-muted-foreground">Çözüm Tarihi</dt>
                <dd className="font-medium">{tarihSaatFormat(uyari.cozumTarihi)}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs text-muted-foreground">Uyarı Tipi</dt>
              <dd className="font-medium">{UYARI_TIP_LABEL[uyari.uyariTipi] ?? uyari.uyariTipi}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* İlgili hayvan */}
      {uyari.hayvan && (
        <Card>
          <CardHeader><CardTitle className="text-sm">İlgili Hayvan</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">
                  #{uyari.hayvan.kupeNo}
                  {uyari.hayvan.isim && ` — ${uyari.hayvan.isim}`}
                </p>
                {uyari.hayvan.irk && (
                  <p className="text-sm text-muted-foreground">{uyari.hayvan.irk}</p>
                )}
              </div>
              <Button variant="outline" size="sm" asChild className="gap-1.5">
                <Link href={`/hayvanlar/${uyari.hayvan.id}`}>
                  <ExternalLink className="h-3.5 w-3.5" />Hayvanı Gör
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Eylemler */}
      <Card>
        <CardContent className="pt-4">
          <UyariEylemler uyariId={uyari.id} mevcutDurum={uyari.durum} />
        </CardContent>
      </Card>
    </div>
  );
}
