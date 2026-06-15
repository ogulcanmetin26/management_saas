"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Beef, Droplets, Bell, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useUyariStore } from "@/stores/uyari-store";

const BOTTOM_NAV_ITEMS = [
  { href: "/panel", label: "Panel", icon: LayoutDashboard },
  { href: "/hayvanlar", label: "Hayvanlar", icon: Beef },
  { href: "/sagim", label: "Sağım", icon: Droplets },
  { href: "/uyarilar", label: "Uyarılar", icon: Bell, badge: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const kritikUyariSayisi = useUyariStore((s) => s.kritikSayi);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur safe-area-pb">
      <div className="flex">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            (item.href !== "/panel" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors relative",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badge && kritikUyariSayisi > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1.5 -right-1.5 h-4 min-w-4 text-[10px] px-0.5"
                  >
                    {kritikUyariSayisi}
                  </Badge>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
        <Link
          href="/ayarlar"
          className={cn(
            "flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors",
            pathname.startsWith("/ayarlar")
              ? "text-primary"
              : "text-muted-foreground"
          )}
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>Daha Fazla</span>
        </Link>
      </div>
    </nav>
  );
}
