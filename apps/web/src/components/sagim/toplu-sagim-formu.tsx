"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { topluSagimKaydiEkle } from "@/lib/actions/sagim-actions";
import { Droplets, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

interface Hayvan {
  id: string;
  kupeNo: string;
  isim: string | null;
}

function bugunStr() {
  return new Date().toISOString().split("T")[0];
}

export function TopluSagimFormu({ hayvanlar }: { hayvanlar: Hayvan[] }) {
  const [acik, setAcik] = useState(false);
  const [sira, setSira] = useState("sabah");

  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      formData.set("sira", sira);
      const sonuc = await topluSagimKaydiEkle(formData);
      if (sonuc?.basari) {
        toast.success(`${sonuc.sayi} hayvan için sağım kaydedildi`);
        setAcik(false);
      }
      return sonuc;
    },
    null
  );

  return (
    <Dialog open={acik} onOpenChange={setAcik}>
      <DialogTrigger asChild>
        <Button className="gap-1.5">
          <Droplets className="h-4 w-4" />Toplu Sağım Girişi
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Toplu Sağım Kaydı</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4 pt-2">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="sagimTarihi">Tarih *</Label>
              <Input id="sagimTarihi" name="sagimTarihi" type="date" defaultValue={bugunStr()} required />
            </div>
            <div className="space-y-1.5">
              <Label>Sağım Sırası *</Label>
              <Select value={sira} onValueChange={setSira}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sabah">Sabah</SelectItem>
                  <SelectItem value="ogle">Öğle</SelectItem>
                  <SelectItem value="aksam">Akşam</SelectItem>
                  <SelectItem value="gece">Gece</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <div className="grid grid-cols-[1fr_120px] gap-3 px-3 py-2 bg-muted text-xs font-medium text-muted-foreground">
              <span>Hayvan</span>
              <span>Miktar (kg)</span>
            </div>
            <div className="divide-y max-h-[50vh] overflow-y-auto">
              {hayvanlar.map((h) => (
                <div key={h.id} className="grid grid-cols-[1fr_120px] gap-3 items-center px-3 py-2">
                  <span className="text-sm font-medium truncate">
                    #{h.kupeNo}{h.isim ? ` — ${h.isim}` : ""}
                  </span>
                  <Input
                    name={`miktar_${h.id}`}
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0.0"
                    className="h-8 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Miktar girilmeyen hayvanlar kaydedilmez. Sıfır bırakılan satırlar atlanır.
          </p>

          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={pending} className="flex-1 gap-2">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              {pending ? "Kaydediliyor…" : "Kaydet"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setAcik(false)}>İptal</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
