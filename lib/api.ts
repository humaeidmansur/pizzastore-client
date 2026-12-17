export const API_BASE = "/api/backend";

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    credentials: "include",
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = (data && (data.message || data.error)) || "Request failed";
    throw new Error(message);
  }
  return data as T;
}

export async function apiUploadImage(imageBase64: string, name?: string) {
  return apiFetch<{ success: boolean; url: string }>("/upload/image", {
    method: "POST",
    body: JSON.stringify({ imageBase64, name }),
  });
}
