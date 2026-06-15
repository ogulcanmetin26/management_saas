import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { db } from "@/lib/db";
import { z } from "zod";
import type { KullaniciRoluType } from "@/lib/auth-types";
import "@/lib/auth-types";

const girisSchema = z.object({
  email: z.string().email(),
  sifre: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/giris",
    error: "/giris",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.rol = (user as any).rol as KullaniciRoluType;
        token.isletmeId = (user as any).isletmeId as string | null;
        token.isletmeAd = (user as any).isletmeAd as string | null;
        token.ad = (user as any).ad as string;
        token.soyad = (user as any).soyad as string;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.kullanici = {
          id: token.id as string,
          email: token.email as string,
          ad: token.ad as string,
          soyad: token.soyad as string,
          rol: token.rol as KullaniciRoluType,
          isletmeId: token.isletmeId as string | null,
          isletmeAd: token.isletmeAd as string | null,
        };
      }
      return session;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-posta", type: "email" },
        sifre: { label: "Şifre", type: "password" },
      },
      async authorize(credentials) {
        const parsed = girisSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, sifre } = parsed.data;

        const kullanici = await db.kullanici.findUnique({
          where: { email },
          include: { isletme: { select: { id: true, ad: true } } },
        });

        if (!kullanici || !kullanici.aktif) return null;

        const sifreGecerli = await compare(sifre, kullanici.sifreHash);
        if (!sifreGecerli) return null;

        await db.kullanici.update({
          where: { id: kullanici.id },
          data: { sonGiris: new Date() },
        });

        return {
          id: kullanici.id,
          email: kullanici.email,
          name: `${kullanici.ad} ${kullanici.soyad}`,
          ad: kullanici.ad,
          soyad: kullanici.soyad,
          rol: kullanici.rol as KullaniciRoluType,
          isletmeId: kullanici.isletme?.id ?? null,
          isletmeAd: kullanici.isletme?.ad ?? null,
        };
      },
    }),
  ],
});
