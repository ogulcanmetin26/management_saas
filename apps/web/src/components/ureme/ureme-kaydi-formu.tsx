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
import { uremeKaydiEkle } from "@/lib/actions/ureme-actions";
import { Plus, Loader2 } from "lucide-react";

interface Hayvan { id: string; kupeNo: string; isim: string | null }

const OLAY_TIPLERI = [
  { value: "kizginlik", label: "Kızgınlık" },
  { value: "tohumlama", label: "Tohumlama" },
  { value: "gebelik_kontrolu", label: "Gebelik Kontrolü" },
  { value: "dogum", label: "Doğum" },
  { value: "kuru_cikisi", label: "Kuruda Çıkış" },
  { value: "kuruya_alma", label: "Kuruya Alma" },
];

const TOHUMLAMA_YONTEMLERI = [
  { value: "dogal", label: "Doğal" },
  { value: "suni_tohumlama", label: "Suni Tohumlama" },
  { value: "embriyo_transferi", label: "Embriyo Transferi" },
];

function bugunStr() {
  return new Date().toISOString().split("T")[0];
}

interface Props {
  hayvanlar: Hayvan[];
  varsayilanHayvanId?: string;
  butonLabel?: string;
}

export function UremeKaydiFormu({ hayvanlar, varsayilanHayvanId, butonLabel = "Üreme Kaydı Ekle" }: Props) {
  const [acik, setAcik] = useState(false);
  const [olayTipi, setOlayTipi] = useState("tohumlama");

  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      formData.set("olayTipi", olayTipi);
      const sonuc = await uremeKaydiEkle(formData);
      if (!sonuc?.hata) setAcik(false);
      return sonuc;
    },
    null
  );

  const isTohumlama = olayTipi === "tohumlama";
  const isGebelikKontrol = olayTipi === "gebelik_kontrolu";
  const isDogum = olayTipi === "dogum";

  return (
    <Dialog open={acik} onOpenChange={setAcik}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Plus className="h-4 w-4" />{butonLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Üreme Kaydı Ekle</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4 pt-2">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}

          {!varsayilanHayvanId && (
            <div className="space-y-1.5">
              <Label htmlFor="hayvanId">Hayvan *</Label>
              <Select name="hayvanId" required>
                <SelectTrigger id="hayvanId"><SelectValue placeholder="Hayvan seçin" /></SelectTrigger>
                <SelectContent>
                  {hayvanlar.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      #{h.kupeNo}{h.isim ? ` — ${h.isim}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {varsayilanHayvanId && (
            <input type="hidden" name="hayvanId" value={varsayilanHayvanId} />
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Olay Tipi *</Label>
              <Select value={olayTipi} onValueChange={setOlayTipi}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {OLAY_TIPLERI.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="kayitTarihi">Tarih *</Label>
              <Input id="kayitTarihi" name="kayitTarihi" type="date" defaultValue={bugunStr()} required />
            </div>
          </div>

          {isTohumlama && (
            <>
              <div className="space-y-1.5">
                <Label>Tohumlama Yöntemi</Label>
                <Select name="tohulmalamaYontemi">
                  <SelectTrigger><SelectValue placeholder="Seçin" /></SelectTrigger>
                  <SelectContent>
                    {TOHUMLAMA_YONTEMLERI.map((y) => (
                      <SelectItem key={y.value} value={y.value}>{y.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="bogaKupeNo">Boğa Küpe No</Label>
                  <Input id="bogaKupeNo" name="bogaKupeNo" placeholder="TR..." />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="spermaKodu">Sperma Kodu</Label>
                  <Input id="spermaKodu" name="spermaKodu" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tahminiDogumTarihi">Tahmini Doğum Tarihi</Label>
                <Input id="tahminiDogumTarihi" name="tahminiDogumTarihi" type="date" />
              </div>
            </>
          )}

          {isGebelikKontrol && (
            <div className="space-y-1.5">
              <Label>Gebelik Sonucu</Label>
              <Select name="gebelikSonucu">
                <SelectTrigger><SelectValue placeholder="Seçin" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gebe">Gebe</SelectItem>
                  <SelectItem value="bos">Boş</SelectItem>
                  <SelectItem value="beklemede">Beklemede</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {isDogum && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="gercekDogumTarihi">Gerçek Doğum Tarihi</Label>
                <Input id="gercekDogumTarihi" name="gercekDogumTarihi" type="date" defaultValue={bugunStr()} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="buzagiKupeNo">Buzağı Küpe No</Label>
                  <Input id="buzagiKupeNo" name="buzagiKupeNo" />
                </div>
                <div className="space-y-1.5">
                  <Label>Buzağı Cinsiyeti</Label>
                  <Select name="buzagiCinsiyeti">
                    <SelectTrigger><SelectValue placeholder="Seçin" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="disi">Dişi</SelectItem>
                      <SelectItem value="erkek">Erkek</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="notlar">Notlar</Label>
            <Textarea id="notlar" name="notlar" rows={2} />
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
