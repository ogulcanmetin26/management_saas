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
import { Textarea } from "@/components/ui/textarea";
import { saglikKaydiEkle } from "@/lib/actions/saglik-actions";
import { Loader2, CheckCircle } from "lucide-react";

const KAYIT_TIP_LABEL: Record<string, string> = {
  muayene: "Muayene",
  asi: "Aşı",
  ilac: "İlaç Tedavisi",
  ameliyat: "Ameliyat",
  lab_sonucu: "Lab Sonucu",
  gozlem: "Gözlem",
};

interface Props {
  hayvanId: string;
}

export function SaglikKaydiFormu({ hayvanId }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, pending] = useActionState(
    async (_prev: { error: string | null; success: boolean }, formData: FormData) => {
      try {
        await saglikKaydiEkle(formData);
        formRef.current?.reset();
        return { error: null, success: true };
      } catch (e: unknown) {
        if (e instanceof Error) return { error: e.message, success: false };
        return { error: "Bir hata oluştu", success: false };
      }
    },
    { error: null, success: false }
  );

  const bugun = new Date().toISOString().split("T")[0];

  return (
    <form ref={formRef} action={action} className="space-y-4">
      <input type="hidden" name="hayvanId" value={hayvanId} />

      {state.error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {state.error}
        </div>
      )}
      {state.success && (
        <div className="p-3 rounded-md bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-sm flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          Sağlık kaydı eklendi
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="kayitTarihi">Tarih *</Label>
          <Input id="kayitTarihi" name="kayitTarihi" type="date" defaultValue={bugun} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="kayitTipi">Kayıt Tipi *</Label>
          <Select name="kayitTipi" defaultValue="muayene">
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(KAYIT_TIP_LABEL).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="tani">Tanı / Açıklama</Label>
          <Input id="tani" name="tani" placeholder="Mastitis şüphesi..." />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ilacAdi">İlaç Adı</Label>
          <Input id="ilacAdi" name="ilacAdi" placeholder="Penisilin" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="doz">Doz</Label>
          <Input id="doz" name="doz" placeholder="10 mL" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="maliyet">Maliyet (₺)</Label>
          <Input id="maliyet" name="maliyet" type="number" step="0.01" placeholder="250" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sonrakiKontrol">Sonraki Kontrol</Label>
          <Input id="sonrakiKontrol" name="sonrakiKontrol" type="date" />
        </div>
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="tedavi">Tedavi Planı</Label>
          <Textarea id="tedavi" name="tedavi" placeholder="Uygulanan tedavi..." rows={2} />
        </div>
        <div className="space-y-1.5 col-span-2">
          <Label htmlFor="notlarSaglik">Notlar</Label>
          <Textarea id="notlarSaglik" name="notlar" placeholder="Ek gözlemler..." rows={2} />
        </div>
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Kaydı Ekle
      </Button>
    </form>
  );
}
