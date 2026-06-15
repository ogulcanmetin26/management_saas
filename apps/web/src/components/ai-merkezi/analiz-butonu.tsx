"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { aiAnalizBaslat } from "@/lib/actions/ai-actions";
import { Brain, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AnalizButonu() {
  const [pending, startTransition] = useTransition();

  function calistir() {
    startTransition(async () => {
      try {
        await aiAnalizBaslat();
        toast.success("AI analizi tamamlandı", { description: "Yeni tahminler ve uyarılar oluşturuldu." });
      } catch {
        toast.error("Analiz başlatılamadı");
      }
    });
  }

  return (
    <Button onClick={calistir} disabled={pending} className="gap-2">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
      {pending ? "Analiz çalışıyor…" : "Analizi Başlat"}
    </Button>
  );
}
