"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { tarihFormat } from "@/lib/date-utils";
import { HAYVAN_DURUM_LABEL, HAYVAN_IRKLARI } from "@/lib/constants";
import { Search, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { useCallback, useState } from "react";
import type { Hayvan, Bolme, SagimKaydi, Uyari, HayvanDurum } from "@prisma/client";

type HayvanRow = Hayvan & {
  bolme: Pick<Bolme, "ad"> | null;
  sagimKayitlari: Pick<SagimKaydi, "miktarKg" | "sagimTarihi">[];
  uyarilar: Pick<Uyari, "id" | "oncelik">[];
};

const DURUM_VARIANT: Record<string, string> = {
  aktif: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  gebe: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  kuruda: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  hasta: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pasif: "bg-muted text-muted-foreground",
  satildi: "bg-muted text-muted-foreground",
  oldu: "bg-muted text-muted-foreground",
};

interface Props {
  hayvanlar: HayvanRow[];
  toplam: number;
  sayfa: number;
  limit: number;
  secilenDurum?: HayvanDurum;
  secilenIrk?: string;
  arananMetin?: string;
}

export function HayvanListesiTablosu({
  hayvanlar,
  toplam,
  sayfa,
  limit,
  secilenDurum,
  secilenIrk,
  arananMetin,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [aramaMetni, setAramaMetni] = useState(arananMetin ?? "");

  const filtrele = useCallback(
    (key: string, value: string | undefined | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      params.delete("sayfa");
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  function aramaYap(e: React.FormEvent) {
    e.preventDefault();
    filtrele("arama", aramaMetni || undefined);
  }

  const toplamSayfa = Math.ceil(toplam / limit);

  return (
    <div className="space-y-4">
      {/* Filtreler */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={aramaYap} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Küpe no veya isim ara..."
              value={aramaMetni}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAramaMetni(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Ara
          </Button>
        </form>
        <Select
          value={secilenDurum ?? "tumu"}
          onValueChange={(v: string | null) => filtrele("durum", !v || v === "tumu" ? undefined : v)}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Durum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tumu">Tüm Durumlar</SelectItem>
            {Object.entries(HAYVAN_DURUM_LABEL).map(([key, label]) => (
              <SelectItem key={key} value={key}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={secilenIrk ?? "tumu"}
          onValueChange={(v: string | null) => filtrele("irk", !v || v === "tumu" ? undefined : v)}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Irk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tumu">Tüm Irklar</SelectItem>
            {HAYVAN_IRKLARI.map((irk) => (
              <SelectItem key={irk} value={irk}>{irk}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tablo */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Küpe No</TableHead>
                <TableHead>Irk</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Bölme</TableHead>
                <TableHead className="text-right">Son Sağım</TableHead>
                <TableHead className="text-right">Uyarı</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hayvanlar.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Hayvan bulunamadı
                  </TableCell>
                </TableRow>
              ) : (
                hayvanlar.map((hayvan) => {
                  const kritikUyari = hayvan.uyarilar.some((u: { oncelik: string }) => u.oncelik === "kritik");
                  const sonSagim = hayvan.sagimKayitlari[0];
                  return (
                    <TableRow key={hayvan.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell>
                        <Link href={`/hayvanlar/${hayvan.id}`} className="block">
                          <div className="font-medium">#{hayvan.kupeNo}</div>
                          {hayvan.isim && (
                            <div className="text-xs text-muted-foreground">{hayvan.isim}</div>
                          )}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm">{hayvan.irk ?? "—"}</TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                            DURUM_VARIANT[hayvan.durum]
                          )}
                        >
                          {HAYVAN_DURUM_LABEL[hayvan.durum]}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {hayvan.bolme?.ad ?? "—"}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {sonSagim ? (
                          <div>
                            <div className="font-medium">{Number(sonSagim.miktarKg).toFixed(1)} kg</div>
                            <div className="text-xs text-muted-foreground">
                              {tarihFormat(sonSagim.sagimTarihi)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {hayvan.uyarilar.length > 0 ? (
                          <Badge
                            variant={kritikUyari ? "destructive" : "secondary"}
                            className="text-xs"
                          >
                            {kritikUyari && <AlertTriangle className="mr-1 h-3 w-3" />}
                            {hayvan.uyarilar.length}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-sm">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Pagination */}
      {toplamSayfa > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {toplam} hayvanın {(sayfa - 1) * limit + 1}–{Math.min(sayfa * limit, toplam)} arası
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={sayfa <= 1}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("sayfa", String(sayfa - 1));
                router.push(`?${params.toString()}`);
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={sayfa >= toplamSayfa}
              onClick={() => {
                const params = new URLSearchParams(searchParams.toString());
                params.set("sayfa", String(sayfa + 1));
                router.push(`?${params.toString()}`);
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
