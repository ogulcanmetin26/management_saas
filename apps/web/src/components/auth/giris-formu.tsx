"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const girisSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  sifre: z.string().min(6, "Şifre en az 6 karakter olmalıdır"),
});

type GirisForm = z.infer<typeof girisSchema>;

export function GirisFormu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/panel";
  const [sifreGoster, setSifreGoster] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GirisForm>({
    resolver: zodResolver(girisSchema),
  });

  async function onSubmit(data: GirisForm) {
    const result = await signIn("credentials", {
      email: data.email,
      sifre: data.sifre,
      redirect: false,
    });

    if (result?.error) {
      toast.error("E-posta veya şifre hatalı");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2">
            <Label htmlFor="email">E-posta</Label>
            <Input
              id="email"
              type="email"
              placeholder="ornek@isletme.com"
              autoComplete="email"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-destructive text-sm">{errors.email.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="sifre">Şifre</Label>
            <div className="relative">
              <Input
                id="sifre"
                type={sifreGoster ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                {...register("sifre")}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setSifreGoster(!sifreGoster)}
              >
                {sifreGoster ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {errors.sifre && (
              <p className="text-destructive text-sm">{errors.sifre.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Giriş yapılıyor...
              </>
            ) : (
              "Giriş Yap"
            )}
          </Button>
          <a
            href="/sifre-sifirla"
            className="text-sm text-muted-foreground hover:text-primary text-center"
          >
            Şifremi unuttum
          </a>
        </CardFooter>
      </form>
    </Card>
  );
}
