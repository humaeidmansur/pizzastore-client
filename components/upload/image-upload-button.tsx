"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiUploadImage } from "@/lib/api";
import type { UploadPurpose } from "@/lib/api";
import { toast } from "sonner";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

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

  async function handleFile(file?: File | null) {
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Only JPEG, PNG, WebP, and GIF images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be 5MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read image"));
        reader.readAsDataURL(file);
      });
      const res = await apiUploadImage(base64, file.name.replace(/\.[^.]+$/, ""), purpose);
      onUploaded(res.url);
      toast.success("Image uploaded.");
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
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
        <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : label}
      </Button>
    </>
  );
}
