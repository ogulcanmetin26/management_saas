"use client";

import { useActionState } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HAYVAN_IRKLARI, HAYVAN_DURUM_LABEL, BOLME_TIP_LABEL } from "@/lib/constants";
import { hayvanEkle } from "@/lib/actions/hayvan-actions";
import { Loader2 } from "lucide-react";
import type { Bolme } from "@prisma/client";

interface Props {
  bolmeler: Bolme[];
}

export function HayvanFormu({ bolmeler }: Props) {
  const [error, action, pending] = useActionState(
    async (_prev: string | null, formData: FormData) => {
      try {
        await hayvanEkle(formData);
        return null;
      } catch (e: unknown) {
        if (e instanceof Error && e.message !== "NEXT_REDIRECT") {
          return e.message;
        }
        throw e;
      }
    },
    null
  );

  const bugun = new Date().toISOString().split("T")[0];

  return (
    <form action={action} className="space-y-6">
      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Temel Bilgiler</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="kupeNo">Küpe No *</Label>
            <Input id="kupeNo" name="kupeNo" placeholder="TR-001" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="isim">İsim</Label>
            <Input id="isim" name="isim" placeholder="BEYAZ" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="irk">Irk</Label>
            <Select name="irk" defaultValue="">
              <SelectTrigger>
                <SelectValue placeholder="Irk seçin" />
              </SelectTrigger>
              <SelectContent>
                {HAYVAN_IRKLARI.map((irk) => (
                  <SelectItem key={irk} value={irk}>{irk}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cinsiyet">Cinsiyet *</Label>
            <Select name="cinsiyet" defaultValue="disi" required>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="disi">Dişi</SelectItem>
                <SelectItem value="erkek">Erkek</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dogumTarihi">Doğum Tarihi</Label>
            <Input id="dogumTarihi" name="dogumTarihi" type="date" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="agirlik">Ağırlık (kg)</Label>
            <Input id="agirlik" name="agirlik" type="number" step="0.1" placeholder="500" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Giriş Bilgileri</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="girisTarihi">Giriş Tarihi *</Label>
            <Input id="girisTarihi" name="girisTarihi" type="date" defaultValue={bugun} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="girisTipi">Giriş Tipi *</Label>
            <Select name="girisTipi" defaultValue="dogum">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dogum">Doğum</SelectItem>
                <SelectItem value="satin_alma">Satın Alma</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="durum">Durum</Label>
            <Select name="durum" defaultValue="aktif">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["aktif", "pasif", "kuruda", "gebe", "hasta"].map((d) => (
                  <SelectItem key={d} value={d}>{HAYVAN_DURUM_LABEL[d]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bolmeId">Bölme</Label>
            <Select name="bolmeId" defaultValue="">
              <SelectTrigger>
                <SelectValue placeholder="Bölme seçin" />
              </SelectTrigger>
              <SelectContent>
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
            <Textarea id="notlar" name="notlar" placeholder="Ek bilgiler..." rows={3} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-end">
        <Button type="button" variant="outline" onClick={() => history.back()}>
          İptal
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Hayvanı Kaydet
        </Button>
      </div>
    </form>
  );
}
