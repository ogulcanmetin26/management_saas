import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";

interface SuruDurumKartiProps {
  aktifHayvan: number;
  gebeHayvan: number;
  hastaHayvan: number;
  kurudaHayvan: number;
}

export function SuruDurumKarti({
  aktifHayvan,
  gebeHayvan,
  hastaHayvan,
  kurudaHayvan,
}: SuruDurumKartiProps) {
  const items = [
    { label: "Sağlıklı", value: aktifHayvan - hastaHayvan, color: "bg-green-500" },
    { label: "Gebe", value: gebeHayvan, color: "bg-blue-500" },
    { label: "Kuruda", value: kurudaHayvan, color: "bg-yellow-500" },
    { label: "Hasta", value: hastaHayvan, color: "bg-destructive" },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Sürü Durumu
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                <span className="text-sm text-muted-foreground">{item.label}</span>
              </div>
              <span className="text-sm font-semibold">{item.value}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 h-2 rounded-full bg-muted overflow-hidden flex">
          {items.map((item) => (
            <div
              key={item.label}
              className={item.color}
              style={{ width: `${aktifHayvan > 0 ? (item.value / aktifHayvan) * 100 : 0}%` }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
