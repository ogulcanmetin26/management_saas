import { create } from "zustand";

interface UyariStore {
  kritikSayi: number;
  aktifSayi: number;
  setCounts: (kritik: number, aktif: number) => void;
  artir: () => void;
}

export const useUyariStore = create<UyariStore>((set) => ({
  kritikSayi: 0,
  aktifSayi: 0,
  setCounts: (kritikSayi, aktifSayi) => set({ kritikSayi, aktifSayi }),
  artir: () => set((s) => ({ aktifSayi: s.aktifSayi + 1 })),
}));
