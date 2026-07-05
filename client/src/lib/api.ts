const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

type GetToken = () => Promise<string | null>;

/**
 * fetch wrapper that attaches the Clerk Bearer token.
 * `getToken` comes from `useAuth()` in a component.
 */
export async function apiFetch<T>(
  path: string,
  getToken: GetToken,
  options: RequestInit = {},
): Promise<T> {
  const token = await getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API ${res.status}: ${res.statusText}`);
  }

  // 204 No Content (e.g. DELETE) or empty body — nothing to parse.
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
