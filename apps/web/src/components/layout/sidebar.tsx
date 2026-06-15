"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Bell,
  Beef,
  Droplets,
  Heart,
  RefreshCw,
  Wheat,
  Bot,
  BarChart3,
  Settings,
  ChevronDown,
  LogOut,
  User,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useUyariStore } from "@/stores/uyari-store";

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

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const kritikUyariSayisi = useUyariStore((s) => s.kritikSayi);

  const kullanici = session?.kullanici;
  const ad = kullanici ? `${kullanici.ad} ${kullanici.soyad}` : "";
  const initials = kullanici
    ? `${kullanici.ad[0]}${kullanici.soyad[0]}`
    : "??";

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r bg-card h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b flex-shrink-0">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground text-base font-bold">
          🐄
        </div>
        <div>
          <p className="font-semibold text-sm leading-none">Akıllı Sürü</p>
          <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[140px]">
            {kullanici?.isletmeAd ?? "Yükleniyor..."}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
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
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && kritikUyariSayisi > 0 && (
                    <Badge
                      variant="destructive"
                      className="h-5 min-w-5 text-xs px-1"
                    >
                      {kritikUyariSayisi}
                    </Badge>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t p-3 flex items-center gap-2 flex-shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger
            className="flex flex-1 items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-accent transition-colors cursor-pointer"
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 text-left min-w-0">
              <p className="text-xs font-medium truncate">{ad}</p>
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground flex-shrink-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-52">
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => window.location.href = "/profil"}
            >
              <User className="mr-2 h-4 w-4" />
              Profilim
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/giris" })}
              className="text-destructive focus:text-destructive cursor-pointer"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Çıkış Yap
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <ThemeToggle />
      </div>
    </aside>
  );
}
