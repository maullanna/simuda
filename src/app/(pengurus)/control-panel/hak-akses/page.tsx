import type { Metadata } from "next";
import { HalamanDisiapkan } from "@/components/HalamanDisiapkan";
import { requireRole } from "@/lib/pengguna";

export const metadata: Metadata = {
  title: "Management Permission · SIMUDA",
};

// Management Permission (KONSEP 5.11b): matriks hak akses per fitur dan tindakan untuk tiap level.
export default async function ManagementPermissionPage() {
  await requireRole("hakAkses", "jalankan");
  return (
    <HalamanDisiapkan
      judul="Management Permission"
      keterangan="Matriks hak akses per fitur dan tindakan untuk tiap level sedang disiapkan."
    />
  );
}
