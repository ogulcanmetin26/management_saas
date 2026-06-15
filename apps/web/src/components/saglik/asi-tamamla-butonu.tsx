"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { asiTamamla } from "@/lib/actions/saglik-actions";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AsiTamamlaButonu({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();

  function tamamla() {
    startTransition(async () => {
      await asiTamamla(id);
      toast.success("Aşı uygulandı olarak işaretlendi");
    });
  }

  return (
    <Button size="sm" variant="outline" onClick={tamamla} disabled={pending} className="gap-1.5 h-7 text-xs">
      {pending ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
      Uygulandı
    </Button>
  );
}
