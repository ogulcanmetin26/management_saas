"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HAYVAN_IRKLARI, HAYVAN_DURUM_LABEL, BOLME_TIP_LABEL } from "@/lib/constants";
import { hayvanGuncelle } from "@/lib/actions/hayvan-actions";
import { Loader2 } from "lucide-react";
import type { Hayvan, Bolme } from "@prisma/client";

interface Props {
  hayvan: Hayvan;
  bolmeler: Bolme[];
}

export function HayvanDuzenleFormu({ hayvan, bolmeler }: Props) {
  const guncelle = hayvanGuncelle.bind(null, hayvan.id);

  const [error, action, pending] = useActionState(
    async (_prev: string | null, formData: FormData) => {
      try {
        await guncelle(formData);
        return null;
      } catch (e: unknown) {
        if (e instanceof Error && e.message !== "NEXT_REDIRECT") return e.message;
        throw e;
      }
    },
    null
  );

  const fmt = (d: Date | null) => d ? new Date(d).toISOString().split("T")[0] : "";

  return (
    <form action={action} className="space-y-6">
      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{error}</div>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Temel Bilgiler</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="kupeNo">Küpe No *</Label>
            <Input id="kupeNo" name="kupeNo" defaultValue={hayvan.kupeNo} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="isim">İsim</Label>
            <Input id="isim" name="isim" defaultValue={hayvan.isim ?? ""} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="irk">Irk</Label>
            <Select name="irk" defaultValue={hayvan.irk ?? ""}>
              <SelectTrigger><SelectValue placeholder="Irk seçin" /></SelectTrigger>
              <SelectContent>
                {HAYVAN_IRKLARI.map((irk) => (
                  <SelectItem key={irk} value={irk}>{irk}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cinsiyet">Cinsiyet *</Label>
            <Select name="cinsiyet" defaultValue={hayvan.cinsiyet}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="disi">Dişi</SelectItem>
                <SelectItem value="erkek">Erkek</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dogumTarihi">Doğum Tarihi</Label>
            <Input id="dogumTarihi" name="dogumTarihi" type="date" defaultValue={fmt(hayvan.dogumTarihi)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="agirlik">Canlı Ağırlık (kg)</Label>
            <Input id="agirlik" name="agirlik" type="number" step="0.1"
              defaultValue={hayvan.canliAgirlik ? String(hayvan.canliAgirlik) : ""} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Durum & Konum</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="girisTarihi">Giriş Tarihi *</Label>
            <Input id="girisTarihi" name="girisTarihi" type="date"
              defaultValue={fmt(hayvan.girisTarihi)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="girisTipi">Giriş Tipi *</Label>
            <Select name="girisTipi" defaultValue={hayvan.girisTipi ?? "dogum"}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="dogum">Doğum</SelectItem>
                <SelectItem value="satin_alma">Satın Alma</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="durum">Durum</Label>
            <Select name="durum" defaultValue={hayvan.durum}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(HAYVAN_DURUM_LABEL).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bolmeId">Bölme</Label>
            <Select name="bolmeId" defaultValue={hayvan.bolmeId ?? ""}>
              <SelectTrigger><SelectValue placeholder="Bölme seçin" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">— Bölme yok —</SelectItem>
                {bolmeler.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.ad} ({BOLME_TIP_LABEL[b.tip]})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notlar">Notlar</Label>
            <Textarea id="notlar" name="notlar" defaultValue={hayvan.notlar ?? ""} rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={() => history.back()}>İptal</Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Kaydet
        </Button>
      </div>
    </form>
  );
}
