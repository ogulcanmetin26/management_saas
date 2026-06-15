import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Droplets, Stethoscope, RefreshCw, Baby, Beef, Wheat } from "lucide-react";

const HIZLI_AKSIYONLAR = [
  { label: "Sağım Gir", href: "/sagim/giris", icon: Droplets },
  { label: "Muayene Ekle", href: "/saglik/muayeneler?yeni=1", icon: Stethoscope },
  { label: "Tohumlama Kaydı", href: "/ureme/tohumlama?yeni=1", icon: RefreshCw },
  { label: "Yeni Hayvan", href: "/hayvanlar/yeni", icon: Beef },
  { label: "Doğum Kaydı", href: "/ureme/dogumlar?yeni=1", icon: Baby },
  { label: "Yem Girişi", href: "/beslenme?yeni=1", icon: Wheat },
];

export function HizliErisim() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Hızlı Erişim
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {HIZLI_AKSIYONLAR.map((aksiyon) => {
            const Icon = aksiyon.icon;
            return (
              <Button
                key={aksiyon.href}
                variant="outline"
                size="sm"
                className="h-auto py-3 flex-col gap-1.5 text-xs"
                asChild
              >
                <Link href={aksiyon.href}>
                  <Icon className="h-4 w-4" />
                  {aksiyon.label}
                </Link>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
