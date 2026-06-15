"use client";

import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { sifreDegistir } from "@/lib/actions/profil-actions";
import { Loader2, CheckCircle2 } from "lucide-react";

export function SifreFormu() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(
    async (_: unknown, formData: FormData) => {
      const sonuc = await sifreDegistir(formData);
      if (sonuc?.basari) formRef.current?.reset();
      return sonuc;
    },
    null
  );

  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">Şifre Değiştir</CardTitle></CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="space-y-4">
          {state?.hata && (
            <p className="text-sm text-destructive bg-destructive/10 rounded p-2">{state.hata}</p>
          )}
          {state?.basari && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 dark:bg-green-950/30 dark:text-green-400 rounded p-2">
              <CheckCircle2 className="h-4 w-4" />Şifre başarıyla değiştirildi
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="mevcutSifre">Mevcut Şifre *</Label>
            <Input id="mevcutSifre" name="mevcutSifre" type="password" autoComplete="current-password" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="yeniSifre">Yeni Şifre *</Label>
            <Input id="yeniSifre" name="yeniSifre" type="password" autoComplete="new-password" required minLength={8} />
            <p className="text-xs text-muted-foreground">En az 8 karakter</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="yeniSifreTekrar">Yeni Şifre (Tekrar) *</Label>
            <Input id="yeniSifreTekrar" name="yeniSifreTekrar" type="password" autoComplete="new-password" required />
          </div>
          <Button type="submit" disabled={pending} variant="outline" className="gap-2">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            Şifreyi Değiştir
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
