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
    // Validation errors come back as a list; show them as readable lines.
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
