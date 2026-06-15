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
import { sagimKaydiEkle } from "@/lib/actions/sagim-actions";
import { SAGIM_SIRASI_LABEL } from "@/lib/constants";
import { Loader2, CheckCircle } from "lucide-react";

interface Props {
  hayvanId: string;
}

export function SagimGirisFormu({ hayvanId }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, pending] = useActionState(
    async (_prev: { error: string | null; success: boolean }, formData: FormData) => {
      try {
        await sagimKaydiEkle(formData);
        formRef.current?.reset();
        return { error: null, success: true };
      } catch (e: unknown) {
        if (e instanceof Error) return { error: e.message, success: false };
        return { error: "Bir hata oluştu", success: false };
      }
    },
    { error: null, success: false }
  );

  const simdi = new Date();
  const bugun = simdi.toISOString().split("T")[0];
  const saat = simdi.getHours();
  const varsayilanSira = saat < 10 ? "sabah" : saat < 14 ? "ogle" : saat < 20 ? "aksam" : "gece";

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
          Sağım kaydedildi
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="sagimTarihi">Tarih *</Label>
          <Input id="sagimTarihi" name="sagimTarihi" type="date" defaultValue={bugun} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sagimSirasi">Sıra *</Label>
          <Select name="sagimSirasi" defaultValue={varsayilanSira}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SAGIM_SIRASI_LABEL).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="miktarKg">Miktar (kg) *</Label>
          <Input
            id="miktarKg"
            name="miktarKg"
            type="number"
            step="0.1"
            min="0"
            placeholder="12.5"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="somatikHucre">SCC (hücre/mL)</Label>
          <Input
            id="somatikHucre"
            name="somatikHucre"
            type="number"
            placeholder="150000"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="sicaklik">Sıcaklık (°C)</Label>
          <Input
            id="sicaklik"
            name="sicaklik"
            type="number"
            step="0.1"
            placeholder="38.5"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notlarSagim">Notlar</Label>
        <Textarea id="notlarSagim" name="notlar" placeholder="Gözlemler..." rows={2} />
      </div>

      <Button type="submit" disabled={pending} className="w-full">
        {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sağımı Kaydet
      </Button>
    </form>
  );
}
