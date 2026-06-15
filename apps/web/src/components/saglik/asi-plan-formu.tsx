"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { asiPlanEkle } from "@/lib/actions/saglik-actions";
import { Syringe, Loader2 } from "lucide-react";

interface Hayvan { id: string; kupeNo: string; isim: string | null }

function bugunStr() {
  return new Date().toISOString().split("T")[0];
}

export function AsiPlanFormu({ hayvanlar }: { hayvanlar: Hayvan[] }) {
  const [acik, setAcik] = useState(false);
  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      const sonuc = await asiPlanEkle(formData);
      if (!sonuc?.hata) setAcik(false);
      return sonuc;
    },
    null
  );

  return (
    <Dialog open={acik} onOpenChange={setAcik}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Syringe className="h-4 w-4" />Aşı Planla
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Aşı Planı Ekle</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4 pt-2">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="asiAdi">Aşı Adı *</Label>
            <Input id="asiAdi" name="asiAdi" placeholder="Şap, BVD, IBR…" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="planlananTarih">Planlanan Tarih *</Label>
            <Input id="planlananTarih" name="planlananTarih" type="date" defaultValue={bugunStr()} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="hayvanId">Hayvan (opsiyonel)</Label>
            <Select name="hayvanId">
              <SelectTrigger id="hayvanId">
                <SelectValue placeholder="Tüm sürü veya seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">— Tüm sürü —</SelectItem>
                {hayvanlar.map((h) => (
                  <SelectItem key={h.id} value={h.id}>
                    #{h.kupeNo}{h.isim ? ` ${h.isim}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notlar">Notlar</Label>
            <Textarea id="notlar" name="notlar" rows={2} placeholder="Doz, uygulama bölgesi…" />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={pending} className="flex-1 gap-2">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Planla
            </Button>
            <Button type="button" variant="outline" onClick={() => setAcik(false)}>İptal</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
