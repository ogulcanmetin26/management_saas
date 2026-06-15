"use client";

import { useActionState, useRef } from "react";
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
import { yemStokuEkle } from "@/lib/actions/beslenme-actions";
import { Plus, Loader2 } from "lucide-react";
import { useState } from "react";

const YEM_TIPI_LABEL: Record<string, string> = {
  kaba: "Kaba Yem",
  kesif: "Kesif Yem",
  mineral: "Mineral",
  karma: "Karma Yem",
};

export function YemStokFormu() {
  const [acik, setAcik] = useState(false);
  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      const sonuc = await yemStokuEkle(formData);
      if (!sonuc?.hata) setAcik(false);
      return sonuc;
    },
    null
  );
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <Dialog open={acik} onOpenChange={setAcik}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" />Yem Ekle
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Yem Stoğu Ekle / Güncelle</DialogTitle>
        </DialogHeader>
        <form ref={formRef} action={action} className="space-y-4 pt-2">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="yemAdi">Yem Adı *</Label>
            <Input id="yemAdi" name="yemAdi" placeholder="Silaj, Arpa, Buğday samanı…" required />
            <p className="text-xs text-muted-foreground">Aynı isimde yem varsa stok güncellenir</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="yemTipi">Yem Tipi *</Label>
            <Select name="yemTipi" required>
              <SelectTrigger id="yemTipi">
                <SelectValue placeholder="Seçin" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(YEM_TIPI_LABEL).map(([val, label]) => (
                  <SelectItem key={val} value={val}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="miktarKg">Miktar (kg) *</Label>
              <Input id="miktarKg" name="miktarKg" type="number" step="0.1" min="0" defaultValue="0" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="birimFiyat">Birim Fiyat (₺/kg)</Label>
              <Input id="birimFiyat" name="birimFiyat" type="number" step="0.01" min="0" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kritikStokKg">Kritik Stok Eşiği (kg)</Label>
            <Input id="kritikStokKg" name="kritikStokKg" type="number" step="0.1" min="0" />
            <p className="text-xs text-muted-foreground">Bu seviyenin altına düşünce uyarı verilir</p>
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={pending} className="flex-1 gap-2">
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Kaydet
            </Button>
            <Button type="button" variant="outline" onClick={() => setAcik(false)}>İptal</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
