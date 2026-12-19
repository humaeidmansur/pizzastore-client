"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUploadImage } from "@/lib/api";
import type { UploadPurpose } from "@/lib/api";
import { toast } from "sonner";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

type UploadStatus = { kind: "success" | "error"; text: string };

type ImageUploadButtonProps = {
  purpose: UploadPurpose;
  onUploaded: (url: string) => void;
  label?: string;
  disabled?: boolean;
};

export function ImageUploadButton({
  purpose,
  onUploaded,
  label = "Upload Image",
  disabled = false,
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<UploadStatus | null>(null);

  async function handleFile(file?: File | null) {
    if (!file) return;
    setStatus(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      const text = "Only JPEG, PNG, WebP, and GIF images are allowed.";
      setStatus({ kind: "error", text });
      toast.error(text);
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      const text = "Image must be 5MB or smaller.";
      setStatus({ kind: "error", text });
      toast.error(text);
      return;
    }

    setUploading(true);
    setProgress(0);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read image"));
        reader.readAsDataURL(file);
      });
      const res = await apiUploadImage(
        base64,
        file.name.replace(/\.[^.]+$/, ""),
        purpose,
        setProgress
      );
      onUploaded(res.url);
      const text = purpose === "profile" ? "Profile picture uploaded and saved." : "Image uploaded.";
      setStatus({ kind: "success", text });
      toast.success(text);
    } catch (e: unknown) {
      const text = (e instanceof Error ? e.message : "") || "Image upload failed.";
      setStatus({ kind: "error", text });
      toast.error(text);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
        disabled={disabled || uploading}
        className="rounded-full"
      >
        <Upload className="h-4 w-4" /> {uploading ? `Uploading ${progress}%` : label}
      </Button>
      {uploading && (
        <div
          className="h-1.5 w-40 overflow-hidden rounded-full bg-[#F3EAE3]"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Image upload progress"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {status && (
        <p
          aria-live="polite"
          className={`text-xs ${status.kind === "error" ? "text-red-700" : "text-green-700"}`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
}
