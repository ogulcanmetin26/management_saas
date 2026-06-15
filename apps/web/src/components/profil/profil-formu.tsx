"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { profilGuncelle } from "@/lib/actions/profil-actions";
import { Loader2, CheckCircle2 } from "lucide-react";

interface Props {
  ad: string;
  soyad: string;
  email: string;
  telefon: string | null;
}

export function ProfilFormu({ ad, soyad, email, telefon }: Props) {
  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => profilGuncelle(formData),
    null
  );

  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">Kişisel Bilgiler</CardTitle></CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          {state?.basari && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 dark:bg-green-950/30 dark:text-green-400 rounded p-2">
              <CheckCircle2 className="h-4 w-4" />Bilgiler güncellendi
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="ad">Ad *</Label>
              <Input id="ad" name="ad" defaultValue={ad} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="soyad">Soyad *</Label>
              <Input id="soyad" name="soyad" defaultValue={soyad} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">E-posta</Label>
            <Input id="email" value={email} disabled className="bg-muted" />
            <p className="text-xs text-muted-foreground">E-posta adresi değiştirilemez</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="telefon">Telefon</Label>
            <Input id="telefon" name="telefon" defaultValue={telefon ?? ""} placeholder="+90 5xx xxx xx xx" />
          </div>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Kaydet
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
