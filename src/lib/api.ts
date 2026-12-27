import { useCallback, useEffect, useState } from "react";

export type Provider = "github" | "google";
export type Role = "user" | "admin";
export type Status = "pending" | "approved" | "rejected";
export type Me = {
  /** False until the sign-in secrets are set on the Worker. */
  ready: boolean;
  providers: Provider[];
  devLogin?: boolean;
  user: { name: string; handle: string | null; image: string | null; role: Role } | null;
};
export type Submission = {
  id: number;
  post: string;
  url: string;
  product: string;
  category: string;
  note?: string;
  status: Status;
  createdAt: number;
  userName?: string;
  userEmail?: string;
  userHandle?: string | null;
  userImage?: string | null;
};

/** Calls this site's API. Sends `body` as a JSON POST when given, and throws the server's own message on failure. */
export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? data?.message ?? "Something went wrong. Try again.");
  return data as T;
}

/** Who is signed in. `undefined` while loading. */
export function useMe() {
  const [me, setMe] = useState<Me>();
  const load = useCallback(
    () => api<Me>("/api/me").then(setMe, () => setMe({ ready: false, providers: [], user: null })),
    [],
  );
  useEffect(() => void load(), [load]);
  return { me, reload: load };
}

export async function signIn(provider: Provider, returnTo: string) {
  const { url } = await api<{ url: string }>("/api/auth/sign-in/social", { provider, callbackURL: returnTo });
  location.assign(url);
}

export const signOut = () => api("/api/auth/sign-out", {}).then(() => location.reload());
