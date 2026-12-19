"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { apiFetch, apiUploadImage } from "@/lib/api";
import type { MenuItem } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Image from "next/image";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Upload, ImageIcon } from "lucide-react";

type FormState = {
  name: string; description: string; category: string; price: string; image: string; ingredients: string; isActive: boolean;
};
const empty: FormState = { name: "", description: "", category: "Cheese", price: "", image: "", ingredients: "", isActive: true };

export default function VendorMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setError("");
    try { const d = await apiFetch<{ items: MenuItem[] }>("/vendor/menu"); setItems(d.items || []); }
    catch (e: unknown) {
      const message = (e instanceof Error ? e.message : "") || "Failed to load menu items.";
      setError(message);
      toast.error(message);
    }
    finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    apiFetch<{ items: MenuItem[] }>("/vendor/menu")
      .then((d) => { if (active) setItems(d.items || []); })
      .catch((e: unknown) => {
        if (!active) return;
        const message = (e instanceof Error ? e.message : "") || "Failed to load menu items.";
        setError(message);
        toast.error(message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function startCreate() { setEditing(null); setForm(empty); setOpen(true); }
  function startEdit(item: MenuItem) {
    setEditing(item);
    setForm({ name: item.name, description: item.description, category: item.category, price: String(item.price), image: item.image, ingredients: (item.ingredients || []).join(", "), isActive: item.isActive });
    setOpen(true);
  }

  async function handleImage(file?: File | null) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be 5MB or smaller."); return; }
    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const res = await apiUploadImage(base64, file.name.replace(/\.[^.]+$/, ""));
      setForm((f) => ({ ...f, image: res.url }));
      toast.success("Image uploaded.");
    } catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Image upload failed."); }
    finally { setUploading(false); }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.description || !form.price || !form.image) { toast.error("Please fill all required fields and upload an image."); return; }
    setSaving(true);
    const payload = {
      name: form.name, description: form.description, category: form.category, price: Number(form.price), image: form.image,
      ingredients: form.ingredients.split(",").map((s) => s.trim()).filter(Boolean),
      isActive: form.isActive,
    };
    try {
      if (editing) {
        await apiFetch(`/vendor/menu/${editing.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast.success("Menu item updated (sent for admin approval if content changed).");
      } else {
        await apiFetch("/vendor/menu", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Menu item created and sent for admin approval.");
      }
      setOpen(false); await load();
    } catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Failed to save menu item."); }
    finally { setSaving(false); }
  }

  async function remove(id: string) {
    if (!confirm("Delete this menu item?")) return;
    try { await apiFetch(`/vendor/menu/${id}`, { method: "DELETE" }); toast.success("Menu item deleted."); await load(); }
    catch (e: unknown) { toast.error((e instanceof Error ? e.message : "") || "Failed to delete item."); }
  }

  return (
    <RoleGuard allow={["vendor"]}>
      <DashboardShell role="vendor" title="My Menu" description="Create and manage your pizza menu items.">
        <div className="surface rounded-2xl p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#2A1A17]">Menu Items</h2>
              <p className="text-sm text-[#6F5B55]">New or edited items require admin approval before publishing.</p>
            </div>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger render={<Button onClick={startCreate} className="rounded-full bg-primary hover:bg-[#8E3225]" />} >
                <Plus className="h-4 w-4" /> Add Item
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FBF6F1]">
                <DialogHeader><DialogTitle className="font-display text-2xl text-[#2A1A17]">{editing ? "Edit Menu Item" : "Add Menu Item"}</DialogTitle></DialogHeader>
                <form onSubmit={save} className="space-y-4 mt-2">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2"><Label>Name *</Label><Input value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} className="bg-white" placeholder="Pizza name" required /></div>
                    <div className="space-y-2"><Label>Category *</Label>
                      <Select value={form.category} onValueChange={(v)=>{ if (v) setForm({...form,category:v}); }}><SelectTrigger className="bg-white w-full"><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
                    </div>
                    <div className="space-y-2"><Label>Price (USD) *</Label><Input type="number" step="0.01" min="1" value={form.price} onChange={(e)=>setForm({...form,price:e.target.value})} className="bg-white" placeholder="14.99" required /></div>
                    <div className="space-y-2 sm:col-span-2"><Label>Description *</Label><Textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} className="bg-white" placeholder="Describe your pizza..." required /></div>
                    <div className="space-y-2 sm:col-span-2"><Label>Ingredients (comma separated)</Label><Input value={form.ingredients} onChange={(e)=>setForm({...form,ingredients:e.target.value})} className="bg-white" placeholder="Mozzarella, Tomato Sauce, Basil" /></div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Pizza Image *</Label>
                      <div className="flex flex-col sm:flex-row gap-3 items-start">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium hover:bg-[#FBF6F1]">
                          <Upload className="h-4 w-4" /> {uploading ? "Uploading..." : "Upload to ImgBB"}
                          <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={(e)=>handleImage(e.target.files?.[0])} />
                        </label>
                        <Input value={form.image} onChange={(e)=>setForm({...form,image:e.target.value})} className="bg-white flex-1" placeholder="Or paste image URL" />
                      </div>
                      {form.image ? <div className="mt-2 relative h-40 w-full max-w-xs overflow-hidden rounded-xl border border-border bg-white"><Image src={form.image} alt="Preview" fill className="object-cover" sizes="320px" /></div> : <div className="mt-2 flex h-40 w-full max-w-xs items-center justify-center rounded-xl border border-dashed border-border bg-white text-[#8A7A74]"><ImageIcon className="h-6 w-6" /></div>}
                    </div>
                    <div className="space-y-2"><Label>Status</Label>
                      <Select value={form.isActive ? "active" : "inactive"} onValueChange={(v)=>{ if (v) setForm({...form,isActive:v==="active"}); }}><SelectTrigger className="bg-white w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent></Select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={saving || uploading} className="bg-primary hover:bg-[#8E3225] rounded-full">{saving ? "Saving..." : editing ? "Save Changes" : "Create Item"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              <Button variant="outline" onClick={load} className="mt-3 border-red-200 text-red-700 hover:bg-red-50">Try Again</Button>
            </div>
          )}
          {loading ? (
            <div className="mt-6 space-y-3">{[1,2,3].map(i=><div key={i} className="h-16 rounded-xl bg-[#F3EAE3] animate-pulse" />)}</div>
          ) : error ? null : items.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-border p-10 text-center text-[#6F5B55]">No menu items yet. Add your first pizza.</div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-[#6F5B55]"><th className="py-3 pr-4 font-medium">Item</th><th className="py-3 pr-4 font-medium">Category</th><th className="py-3 pr-4 font-medium">Price</th><th className="py-3 pr-4 font-medium">Status</th><th className="py-3 pr-4 font-medium">Active</th><th className="py-3 text-right font-medium">Actions</th></tr></thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-b border-border/60 last:border-0">
                      <td className="py-3 pr-4"><div className="flex items-center gap-3"><div className="h-10 w-10 rounded-lg overflow-hidden bg-[#F3EAE3] shrink-0 relative"><Image src={item.image} alt={item.name} fill className="object-cover" sizes="40px" /></div><span className="font-medium text-[#2A1A17]">{item.name}</span></div></td>
                      <td className="py-3 pr-4 text-[#5A4A45]">{item.category}</td>
                      <td className="py-3 pr-4 text-[#2A1A17]">{formatPrice(item.price)}</td>
                      <td className="py-3 pr-4"><span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${item.status==='approved'?'bg-green-50 text-green-700 border-green-200':item.status==='rejected'?'bg-red-50 text-red-700 border-red-200':'bg-amber-50 text-amber-700 border-amber-200'}`}>{item.status}</span></td>
                      <td className="py-3 pr-4 text-[#5A4A45]">{item.isActive ? "Yes" : "No"}</td>
                      <td className="py-3 text-right"><div className="inline-flex gap-2">
                        <Button size="sm" variant="outline" onClick={()=>startEdit(item)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" variant="outline" onClick={()=>remove(item.id)} className="border-red-200 text-red-700 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DashboardShell>
    </RoleGuard>
  );
}



