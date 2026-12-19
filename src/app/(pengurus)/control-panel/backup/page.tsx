import type { Metadata } from "next";
import { HalamanDisiapkan } from "@/components/HalamanDisiapkan";
import { requireRole } from "@/lib/pengguna";

export const metadata: Metadata = {
  title: "Backup · SIMUDA",
};

// Backup (KONSEP 5.11b & 5.13): cadangan database. Ditunda; sementara memakai backup bawaan Neon.
export default async function BackupPage() {
  await requireRole("backup", "jalankan");
  return (
    <HalamanDisiapkan
      judul="Backup"
      keterangan="Cadangan database terjadwal sedang disiapkan. Sementara ini memakai backup bawaan penyedia database."
    />
  );
}
