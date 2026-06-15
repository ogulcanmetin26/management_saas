"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import {
  Menu,
  Bell,
  LayoutDashboard,
  Beef,
  Droplets,
  Heart,
  RefreshCw,
  Wheat,
  Bot,
  BarChart3,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useUyariStore } from "@/stores/uyari-store";
import { buttonVariants } from "@/components/ui/button";

const NAV_ITEMS = [
  { href: "/panel", label: "Panel", icon: LayoutDashboard },
  { href: "/uyarilar", label: "Uyarılar", icon: Bell, badge: true },
  { href: "/hayvanlar", label: "Hayvanlar", icon: Beef },
  { href: "/sagim", label: "Sağım", icon: Droplets },
  { href: "/saglik", label: "Sağlık", icon: Heart },
  { href: "/ureme", label: "Üreme", icon: RefreshCw },
  { href: "/beslenme", label: "Beslenme", icon: Wheat },
  { href: "/ai-merkezi", label: "AI Merkezi", icon: Bot },
  { href: "/raporlar", label: "Raporlar", icon: BarChart3 },
  { href: "/ayarlar", label: "Ayarlar", icon: Settings },
];

export function MobileHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
  const kritikUyariSayisi = useUyariStore((s) => s.kritikSayi);

  return (
    <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between h-14 px-4 border-b bg-background/95 backdrop-blur">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex items-center gap-3 px-4 h-14 border-b">
            <span className="text-2xl">🐄</span>
            <div>
              <p className="font-semibold text-sm">Akıllı Sürü</p>
              <p className="text-xs text-muted-foreground">
                {session?.kullanici?.isletmeAd}
              </p>
            </div>
          </div>
          <nav className="py-4 px-2">
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/panel" && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 flex-shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {item.badge && kritikUyariSayisi > 0 && (
                        <Badge variant="destructive" className="h-5 min-w-5 text-xs px-1">
                          {kritikUyariSayisi}
                        </Badge>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="absolute bottom-0 left-0 right-0 border-t p-3 flex gap-2">
            <Link
              href="/profil"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "flex-1 justify-start gap-2"
              )}
            >
              <User className="h-4 w-4" />
              Profilim
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/giris" })}
              className="text-destructive hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex items-center gap-2">
        <span className="font-semibold text-sm">Akıllı Sürü</span>
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Link
          href="/uyarilar"
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "relative"
          )}
        >
          <Bell className="h-5 w-5" />
          {kritikUyariSayisi > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-destructive text-destructive-foreground text-[10px] rounded-full flex items-center justify-center">
              {kritikUyariSayisi}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
