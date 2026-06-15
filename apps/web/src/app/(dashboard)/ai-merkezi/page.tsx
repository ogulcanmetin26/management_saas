import type { Metadata } from "next";
import type { ElementType } from "react";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnalizButonu } from "@/components/ai-merkezi/analiz-butonu";
import { ModelSkorGrafik } from "@/components/ai-merkezi/model-skor-grafik";
import { tarihSaatFormat } from "@/lib/date-utils";
import { cn } from "@/lib/utils";
import { Brain, AlertTriangle, TrendingUp, Activity, Zap, Heart } from "lucide-react";

export const metadata: Metadata = { title: "AI Merkezi" };

const MODEL_META: Record<string, { label: string; aciklama: string; ikon: ElementType; renk: string }> = {
  mastitis_riski: {
    label: "Mastitis Riski",
    aciklama: "SCC ve sağım geçmişine göre meme iltihabı risk tahmini",
    ikon: AlertTriangle,
    renk: "text-red-500",
  },
  kizginlik_tespit: {
    label: "Kızgınlık Tespiti",
    aciklama: "Davranış ve üreme döngüsüne göre kızgınlık tahmini",
    ikon: Heart,
    renk: "text-pink-500",
  },
  verim_anomali: {
    label: "Verim Anomalisi",
    aciklama: "Süt verimindeki anormal düşüş veya yükselmeleri tespit eder",
    ikon: TrendingUp,
    renk: "text-orange-500",
  },
  dogum_tahmini: {
    label: "Doğum Tahmini",
    aciklama: "Gebelik süresine göre doğum tarihini tahmin eder",
    ikon: Zap,
    renk: "text-blue-500",
  },
  genel_saglik: {
    label: "Genel Sağlık",
    aciklama: "Birden fazla faktörü birleştiren genel sağlık skoru",
    ikon: Activity,
    renk: "text-green-500",
  },
};

const ONCELIK_RENK: Record<string, string> = {
  kritik: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  yuksek: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  orta: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  dusuk: "bg-muted text-muted-foreground",
};

export default async function AiMerkeziSayfasi() {
  const session = await auth();
  const isletmeId = session!.kullanici.isletmeId!;

  const [sonTahminler, aiUyarilari, modelOzet, toplamTahmin] = await Promise.all([
    db.aiTahmini.findMany({
      where: { isletmeId },
      include: { hayvan: { select: { id: true, kupeNo: true, isim: true } } },
      orderBy: { tahminTarihi: "desc" },
      take: 50,
    }),
    db.uyari.findMany({
      where: { isletmeId, durum: "aktif", aiSkoru: { not: null } },
      include: { hayvan: { select: { id: true, kupeNo: true, isim: true } } },
      orderBy: { olusturmaTarihi: "desc" },
      take: 30,
    }),
    db.aiTahmini.groupBy({
      by: ["modelAdi"],
      where: { isletmeId },
      _avg: { skor: true },
      _count: { id: true },
      _max: { tahminTarihi: true },
    }),
    db.aiTahmini.count({ where: { isletmeId } }),
  ]);

  // Radar chart verisi
  const radarVeri = modelOzet.map((m) => ({
    model: MODEL_META[m.modelAdi]?.label ?? m.modelAdi,
    ort: Number(m._avg.skor ?? 0),
  }));

  // Kritik tahminler (son analiz, yüksek skor)
  const kritikTahminler = sonTahminler
    .filter((t) => Number(t.skor) > 0.65)
    .slice(0, 15);

  const sonAnalizTarihi = sonTahminler[0]?.tahminTarihi ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Merkezi"
        description="Yapay zeka destekli sürü sağlığı ve performans analizi"
      >
        <AnalizButonu />
      </PageHeader>

      {/* Özet */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Brain className="h-3.5 w-3.5" />Toplam Tahmin
            </div>
            <div className="text-xl font-bold">{toplamTahmin}</div>
            <div className="text-xs text-muted-foreground">{modelOzet.length} model</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <AlertTriangle className="h-3.5 w-3.5 text-red-500" />AI Uyarısı
            </div>
            <div className="text-xl font-bold text-red-600">{aiUyarilari.length}</div>
            <div className="text-xs text-muted-foreground">aktif</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
              <Activity className="h-3.5 w-3.5 text-orange-500" />Yüksek Risk
            </div>
            <div className="text-xl font-bold text-orange-600">{kritikTahminler.length}</div>
            <div className="text-xs text-muted-foreground">&gt;%65 skor</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="text-xs text-muted-foreground mb-1">Son Analiz</div>
            <div className="text-sm font-medium">
              {sonAnalizTarihi ? tarihSaatFormat(sonAnalizTarihi) : "—"}
            </div>
            <div className="text-xs text-muted-foreground">otomatik</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Model kartları */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">AI Modelleri</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(MODEL_META).map(([modelAdi, meta]) => {
              const ozet = modelOzet.find((m) => m.modelAdi === modelAdi);
              const Ikon = meta.ikon;
              const ort = ozet ? Number(ozet._avg.skor ?? 0) : null;
              return (
                <Card key={modelAdi} className="transition-shadow hover:shadow-sm">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Ikon className={cn("h-5 w-5 shrink-0", meta.renk)} />
                        <span className="text-sm font-medium">{meta.label}</span>
                      </div>
                      {ozet ? (
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {ozet._count.id} tahmin
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs shrink-0 text-muted-foreground">
                          Bekliyor
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{meta.aciklama}</p>
                    {ort !== null && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Ort. risk skoru</span>
                          <span className={cn("font-medium", ort > 0.6 ? "text-red-600" : ort > 0.4 ? "text-orange-500" : "text-green-600")}>
                            %{(ort * 100).toFixed(0)}
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5">
                          <div
                            className={cn("h-1.5 rounded-full", ort > 0.6 ? "bg-red-500" : ort > 0.4 ? "bg-orange-400" : "bg-green-500")}
                            style={{ width: `${ort * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Radar grafik */}
        <Card>
          <CardHeader><CardTitle className="text-sm">Risk Profili</CardTitle></CardHeader>
          <CardContent>
            <ModelSkorGrafik veri={radarVeri} />
            {radarVeri.length === 0 && (
              <p className="text-xs text-muted-foreground text-center mt-2">
                Analiz başlatarak AI modellerini çalıştırın
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="uyarilar">
        <TabsList>
          <TabsTrigger value="uyarilar">AI Uyarıları</TabsTrigger>
          <TabsTrigger value="tahminler">Son Tahminler</TabsTrigger>
        </TabsList>

        {/* AI Uyarıları */}
        <TabsContent value="uyarilar" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {aiUyarilari.length === 0 ? (
                <div className="py-8 text-center">
                  <Brain className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    AI uyarısı yok. "Analizi Başlat" ile sürüyü tara.
                  </p>
                </div>
              ) : (
                <div className="divide-y">
                  {aiUyarilari.map((u) => (
                    <div key={u.id} className="py-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", ONCELIK_RENK[u.oncelik])}>
                              {u.oncelik.charAt(0).toUpperCase() + u.oncelik.slice(1)}
                            </span>
                            {u.hayvan && (
                              <Link href={`/hayvanlar/${u.hayvan.id}`} className="text-sm font-medium hover:underline">
                                #{u.hayvan.kupeNo}{u.hayvan.isim ? ` ${u.hayvan.isim}` : ""}
                              </Link>
                            )}
                          </div>
                          <p className="text-sm mt-0.5">{u.baslik}</p>
                          {u.aciklama && <p className="text-xs text-muted-foreground">{u.aciklama}</p>}
                        </div>
                        {u.aiSkoru && (
                          <div className="text-right shrink-0">
                            <div className={cn("text-sm font-bold", Number(u.aiSkoru) > 0.7 ? "text-red-600" : "text-orange-500")}>
                              %{(Number(u.aiSkoru) * 100).toFixed(0)}
                            </div>
                            <div className="text-xs text-muted-foreground">güven</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Son tahminler */}
        <TabsContent value="tahminler" className="mt-4">
          <Card>
            <CardContent className="pt-4">
              {sonTahminler.length === 0 ? (
                <p className="text-sm text-muted-foreground py-8 text-center">Tahmin yok</p>
              ) : (
                <div className="divide-y">
                  {sonTahminler.map((t) => {
                    const skor = Number(t.skor);
                    const meta = MODEL_META[t.modelAdi];
                    return (
                      <div key={t.id} className="flex items-center justify-between py-2.5 gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {meta && <meta.ikon className={cn("h-4 w-4 shrink-0", meta.renk)} />}
                          <div className="min-w-0">
                            <Link href={`/hayvanlar/${t.hayvan.id}`} className="text-sm font-medium hover:underline">
                              #{t.hayvan.kupeNo}{t.hayvan.isim ? ` ${t.hayvan.isim}` : ""}
                            </Link>
                            <div className="text-xs text-muted-foreground">{meta?.label ?? t.modelAdi}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="w-20 bg-muted rounded-full h-1.5">
                            <div
                              className={cn("h-1.5 rounded-full", skor > 0.6 ? "bg-red-500" : skor > 0.4 ? "bg-orange-400" : "bg-green-500")}
                              style={{ width: `${skor * 100}%` }}
                            />
                          </div>
                          <span className={cn("text-sm font-bold w-10 text-right", skor > 0.6 ? "text-red-600" : skor > 0.4 ? "text-orange-500" : "text-green-600")}>
                            %{(skor * 100).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
