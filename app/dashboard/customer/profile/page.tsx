"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { ImageUploadButton } from "@/components/upload/image-upload-button";
import { toast } from "sonner";
import { authClient } from "@/app/lib/auth-client";

export default function CustomerProfilePage() {
  return (
    <RoleGuard allow={["customer"]}>
      <ProfileInner role="customer" />
    </RoleGuard>
  );
}

export function ProfileInner({ role }: { role: "customer" | "vendor" | "admin" }) {
  const { data: session } = authClient.useSession();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ user: { name?: string; phone?: string; address?: string; image?: string } }>("/users/me")
      .then((d) => {
        if (!active) return;
        setName(d.user?.name || "");
        setPhone(d.user?.phone || "");
        setAddress(d.user?.address || "");
        setImage(d.user?.image || "");
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/users/me", { method: "PATCH", body: JSON.stringify({ name, phone, address, image }) });
      toast.success("Profile updated.");
    } catch (e: unknown) {
      toast.error((e instanceof Error ? e.message : "") || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell role={role} title="Profile" description="Manage your account information.">
      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="surface rounded-2xl p-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-24 w-24 rounded-full bg-[#F3EAE3] overflow-hidden flex items-center justify-center text-primary text-3xl font-display font-bold">
              {image ? <Image src={image} alt={name || "Profile"} fill className="object-cover" sizes="96px" /> : (name || "U").charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#2A1A17]">{name || "Your Name"}</h2>
            <p className="text-sm text-[#6F5B55]">{(session?.user as { email?: string } | undefined)?.email}</p>
            <span className="mt-3 inline-flex rounded-full bg-[#F8EAE5] px-3 py-1 text-xs font-medium text-primary capitalize">{role}</span>
          </div>
        </div>

        <div className="surface rounded-2xl p-6">
          <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Personal Information</h2>
          <form onSubmit={save} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="bg-white" /></div>
              <div className="space-y-2"><Label htmlFor="phone">Phone number</Label><Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="bg-white" placeholder="Your phone number" /></div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="image">Profile image URL</Label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {role !== "customer" && (
                  <ImageUploadButton
                    purpose="profile"
                    label="Upload Picture"
                    disabled={saving}
                    onUploaded={(url) => setImage(url)}
                  />
                )}
                <Input id="image" value={image} onChange={(e) => setImage(e.target.value)} className="bg-white flex-1" placeholder="https://..." />
              </div>
              <p className="text-xs text-[#8A7A74]">New uploads are hosted on Cloudinary. Existing image URLs remain supported.</p>
            </div>
            <div className="space-y-2"><Label htmlFor="address">Address</Label><Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="bg-white" placeholder="Your address" /></div>
            <Button type="submit" disabled={saving} className="rounded-full bg-primary hover:bg-[#8E3225]">{saving ? "Saving..." : "Save Changes"}</Button>
          </form>
        </div>
      </div>
    </DashboardShell>
  );
}



