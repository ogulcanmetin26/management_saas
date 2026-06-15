import type { Metadata } from "next";

export const metadata: Metadata = { title: "Kayıt Ol" };

export default function KayitSayfasi() {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground text-2xl font-bold">
            🐄
          </div>
        </div>
        <h1 className="text-2xl font-bold tracking-tight">İşletme Kaydı</h1>
        <p className="text-muted-foreground text-sm">
          Yeni bir işletme hesabı oluşturun
        </p>
      </div>
      <p className="text-center text-muted-foreground text-sm">
        Kayıt formu yakında aktif olacak.
      </p>
    </div>
  );
}
