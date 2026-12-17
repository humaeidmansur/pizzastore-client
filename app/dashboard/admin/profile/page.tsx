"use client";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { ProfileInner } from "@/app/dashboard/customer/profile/page";
export default function AdminProfilePage(){return <RoleGuard allow={["admin"]}><ProfileInner role="admin" /></RoleGuard>}
