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

export type UploadPurpose = "menu" | "profile";
export type UploadProgressCallback = (percent: number) => void;

export async function apiUploadImage(
  imageBase64: string,
  name?: string,
  purpose: UploadPurpose = "menu",
  onProgress?: UploadProgressCallback
): Promise<{ success: boolean; url: string; publicId?: string; provider?: string; storedInProfile?: boolean }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE}/upload/image`);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Content-Type", "application/json");

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onload = () => {
      let data: { message?: string; error?: string } & Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        // Keep the generic error below for non-JSON responses.
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        const message = data.message || data.error || "Image upload failed";
        reject(new Error(message));
        return;
      }
      onProgress?.(100);
      resolve(data as { success: boolean; url: string; publicId?: string; provider?: string; storedInProfile?: boolean });
    };

    xhr.onerror = () => reject(new Error("Image upload failed"));
    xhr.ontimeout = () => reject(new Error("Image upload timed out"));

    xhr.send(JSON.stringify({ imageBase64, name, purpose }));
  });
}
