"use client";

import { useActionState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { BOLME_TIP_LABEL } from "@/lib/constants";
import { bolmeEkle } from "@/lib/actions/bolme-actions";
import { Plus, Loader2 } from "lucide-react";
import type { Bolme } from "@prisma/client";

type BolmeWithCount = Bolme & { _count: { hayvanlar: number } };

interface Props {
  bolmeler: BolmeWithCount[];
  isletmeId: string;
}

export function BolmelerAyarlari({ bolmeler, isletmeId }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const [state, action, pending] = useActionState(
    async (_prev: { error: string | null; success: boolean }, formData: FormData) => {
      try {
        await bolmeEkle(formData);
        formRef.current?.reset();
        return { error: null, success: true };
      } catch (e: unknown) {
        if (e instanceof Error) return { error: e.message, success: false };
        return { error: "Bir hata oluştu", success: false };
      }
    },
    { error: null, success: false }
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader><CardTitle className="text-sm">Mevcut Bölmeler</CardTitle></CardHeader>
        <CardContent>
          {bolmeler.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">Henüz bölme yok</p>
          ) : (
            <div className="divide-y">
              {bolmeler.map((b) => (
                <div key={b.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-sm font-medium">{b.ad}</div>
                    <div className="text-xs text-muted-foreground">
                      {BOLME_TIP_LABEL[b.tip]} · Kapasite: {b.kapasite ?? "—"}
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {b._count.hayvanlar} hayvan
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Plus className="h-4 w-4" />Yeni Bölme Ekle</CardTitle></CardHeader>
        <CardContent>
          <form ref={formRef} action={action} className="space-y-3">
            <input type="hidden" name="isletmeId" value={isletmeId} />

            {state.error && (
              <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">{state.error}</div>
            )}
            {state.success && (
              <div className="p-3 rounded-md bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-sm">
                Bölme eklendi
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="bolmeAd">Bölme Adı *</Label>
                <Input id="bolmeAd" name="ad" placeholder="Laktasyon A" required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bolmeTip">Tip *</Label>
                <Select name="tip" defaultValue="genel">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(BOLME_TIP_LABEL).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kapasite">Kapasite</Label>
                <Input id="kapasite" name="kapasite" type="number" placeholder="50" />
              </div>
            </div>

            <Button type="submit" disabled={pending} size="sm">
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Bölme Ekle
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
