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
import { beslenmeKaydiEkle } from "@/lib/actions/beslenme-actions";
import { Plus, Loader2 } from "lucide-react";

interface Yem { id: string; yemAdi: string; miktarKg: number }
interface Bolme { id: string; ad: string }

function tarihStr(d: Date) {
  return d.toISOString().split("T")[0];
}

export function BeslenmeKaydiFormu({ yemler, bolmeler }: { yemler: Yem[]; bolmeler: Bolme[] }) {
  const [acik, setAcik] = useState(false);
  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      const sonuc = await beslenmeKaydiEkle(formData);
      if (!sonuc?.hata) setAcik(false);
      return sonuc;
    },
    null
  );

  return (
    <Dialog open={acik} onOpenChange={setAcik}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Plus className="h-4 w-4" />Besleme Kaydı
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Besleme Kaydı Ekle</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4 pt-2">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="yemId">Yem *</Label>
            <Select name="yemId" required>
              <SelectTrigger id="yemId">
                <SelectValue placeholder="Yem seçin" />
              </SelectTrigger>
              <SelectContent>
                {yemler.map((y) => (
                  <SelectItem key={y.id} value={y.id}>
                    {y.yemAdi} ({Number(y.miktarKg).toFixed(0)} kg)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bolmeId">Bölme (opsiyonel)</Label>
            <Select name="bolmeId">
              <SelectTrigger id="bolmeId">
                <SelectValue placeholder="Bölme seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">— Seçilmedi —</SelectItem>
                {bolmeler.map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.ad}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="miktarKg">Miktar (kg) *</Label>
              <Input id="miktarKg" name="miktarKg" type="number" step="0.1" min="0.1" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="kayitTarihi">Tarih *</Label>
              <Input id="kayitTarihi" name="kayitTarihi" type="date" defaultValue={tarihStr(new Date())} required />
            </div>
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
