export class ApiError extends Error {}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (
      res.status === 401 &&
      !path.startsWith("/api/auth/") &&
      typeof window !== "undefined"
    ) {
      window.location.assign(
        `/login?next=${encodeURIComponent(window.location.pathname)}`,
      );
    }

    const issues = data?.issues as
      | { path: (string | number)[]; message: string }[]
      | undefined;
    const message = issues?.length
      ? issues
          .map((i) =>
            i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message,
          )
          .join("\n")
      : (data?.error ?? `Request failed (${res.status})`);
    throw new ApiError(message);
  }
  return data as T;
}
