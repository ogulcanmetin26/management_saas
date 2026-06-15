import { Suspense } from "react";
import { GirisFormu } from "@/components/auth/giris-formu";
import { Skeleton } from "@/components/ui/skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Giriş Yap" };

export default function GirisSayfasi() {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground text-2xl font-bold">
            🐄
          </div>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Akıllı Sürü</h1>
        <p className="text-muted-foreground text-sm">
          Hesabınıza giriş yapın
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <GirisFormu />
      </Suspense>
    </div>
  );
}
