import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );

export const clock = (seconds: number) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

/** The address as people type it: no scheme, no www, or the repo name where the host alone says nothing (github.com). */
export const domain = (url: string) => {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, "");
  return host === "github.com" ? (pathname.split("/").filter(Boolean).pop() ?? host) : host;
};
