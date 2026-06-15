"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { uyariDurumGuncelle } from "@/lib/actions/uyari-actions";
import { CheckCircle2, EyeOff, RotateCcw, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  uyariId: string;
  mevcutDurum: string;
}

export function UyariEylemler({ uyariId, mevcutDurum }: Props) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function guncelle(durum: "okundu" | "cozuldu" | "yoksayildi" | "aktif") {
    startTransition(async () => {
      await uyariDurumGuncelle(uyariId, durum);
      const MESAJ: Record<string, string> = {
        okundu: "Uyarı okundu olarak işaretlendi",
        cozuldu: "Uyarı çözüldü olarak kapatıldı",
        yoksayildi: "Uyarı yoksayıldı",
        aktif: "Uyarı tekrar aktif edildi",
      };
      toast.success(MESAJ[durum]);
      router.push("/uyarilar");
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {mevcutDurum === "aktif" && (
        <>
          <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => guncelle("okundu")}
            className="gap-1.5"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <EyeOff className="h-4 w-4" />}
            Okundu İşaretle
          </Button>
          <Button
            size="sm"
            disabled={pending}
            onClick={() => guncelle("cozuldu")}
            className="gap-1.5"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            Çözüldü
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={pending}
            onClick={() => guncelle("yoksayildi")}
            className="gap-1.5 text-muted-foreground"
          >
            Yoksay
          </Button>
        </>
      )}
      {mevcutDurum !== "aktif" && (
        <Button
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={() => guncelle("aktif")}
          className="gap-1.5"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
          Tekrar Aktif Et
        </Button>
      )}
    </div>
  );
}
