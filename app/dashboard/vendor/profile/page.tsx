"use client";
import { RoleGuard } from "@/components/dashboard/role-guard";
import { ProfileInner } from "@/app/dashboard/customer/profile/page";
export default function VendorProfilePage(){return <RoleGuard allow={["vendor"]}><ProfileInner role="vendor" /></RoleGuard>}
