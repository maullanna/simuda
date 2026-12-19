import type { Metadata } from "next";
import { HalamanDisiapkan } from "@/components/HalamanDisiapkan";
import { requireRole } from "@/lib/pengguna";

export const metadata: Metadata = {
  title: "User Management · SIMUDA",
};

// User Management (KONSEP 5.11b): daftar akun login pengurus. Isinya dipindah dari halaman Kepengurusan (menyusul).
export default async function UserManagementPage() {
  await requireRole("akunLogin", "jalankan");
  return (
    <HalamanDisiapkan
      judul="User Management"
      keterangan="Kelola akun login pengurus (buat, reset kata sandi, suspend/pulihkan) sedang dipindahkan ke sini dari halaman Kepengurusan."
    />
  );
}
