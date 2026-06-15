import { format, formatDistanceToNow, differenceInDays } from "date-fns";
import { tr } from "date-fns/locale";

export function tarihFormat(tarih: Date | string, pattern = "d MMM yyyy"): string {
  return format(new Date(tarih), pattern, { locale: tr });
}

export function tarihSaatFormat(tarih: Date | string): string {
  return format(new Date(tarih), "d MMM yyyy HH:mm", { locale: tr });
}

export function kadarFormat(tarih: Date | string): string {
  return formatDistanceToNow(new Date(tarih), { locale: tr, addSuffix: true });
}

export function gunFarki(tarih1: Date | string, tarih2: Date | string = new Date()): number {
  return differenceInDays(new Date(tarih2), new Date(tarih1));
}

export function bugun(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}
