"use client";

import { useTransition } from "react";
import { yemStokuSil } from "@/lib/actions/beslenme-actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const YEM_TIPI_LABEL: Record<string, string> = {
  kaba: "Kaba Yem",
  kesif: "Kesif Yem",
  mineral: "Mineral",
  karma: "Karma Yem",
};

const YEM_TIPI_RENK: Record<string, string> = {
  kaba: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  kesif: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  mineral: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  karma: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

interface StokKartiProps {
  id: string;
  yemAdi: string;
  yemTipi: string;
  miktarKg: number;
  birimFiyat: number | null;
  kritikStokKg: number | null;
}

export function StokKarti({ id, yemAdi, yemTipi, miktarKg, birimFiyat, kritikStokKg }: StokKartiProps) {
  const [pending, startTransition] = useTransition();
  const kritik = kritikStokKg !== null && miktarKg <= kritikStokKg;
  const doluluk = kritikStokKg ? Math.min(100, (miktarKg / (kritikStokKg * 3)) * 100) : null;

  function sil() {
    if (!confirm(`"${yemAdi}" stoğunu silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      await yemStokuSil(id);
      toast.success("Yem stoğu silindi");
    });
  }

  return (
    <div className={cn("border rounded-lg p-4 space-y-3 transition-colors", kritik && "border-orange-300 bg-orange-50/50 dark:bg-orange-950/20")}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm">{yemAdi}</span>
            {kritik && <AlertTriangle className="h-4 w-4 text-orange-500 flex-shrink-0" />}
          </div>
          <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1", YEM_TIPI_RENK[yemTipi] ?? "bg-muted text-muted-foreground")}>
            {YEM_TIPI_LABEL[yemTipi] ?? yemTipi}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
          onClick={sil}
          disabled={pending}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className={cn("text-2xl font-bold", kritik ? "text-orange-600" : "text-foreground")}>
            {miktarKg.toFixed(0)}
            <span className="text-sm font-normal text-muted-foreground ml-1">kg</span>
          </span>
          {birimFiyat && (
            <span className="text-xs text-muted-foreground">{birimFiyat.toFixed(2)} ₺/kg</span>
          )}
        </div>
        {doluluk !== null && (
          <div className="w-full bg-muted rounded-full h-1.5">
            <div
              className={cn("h-1.5 rounded-full transition-all", doluluk < 34 ? "bg-red-500" : doluluk < 66 ? "bg-orange-400" : "bg-green-500")}
              style={{ width: `${doluluk}%` }}
            />
          </div>
        )}
        {kritikStokKg && (
          <p className="text-xs text-muted-foreground">Kritik eşik: {kritikStokKg.toFixed(0)} kg</p>
        )}
      </div>
    </div>
  );
}
