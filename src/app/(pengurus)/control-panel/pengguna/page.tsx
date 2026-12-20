import type { Metadata } from "next";
import { ManajemenPengguna, type BarisAkun } from "@/components/control-panel/ManajemenPengguna";
import { ambilSemuaLevel, ambilSemuaPengurus } from "@/lib/data/pengurus";
import { requireRole } from "@/lib/pengguna";

export const metadata: Metadata = {
  title: "User Management · SIMUDA",
};

// User Management (KONSEP 5.11b): pusat kelola akun login pengurus. Hanya Administrator
// (atau level yang diberi hak akunLogin).
export default async function UserManagementPage() {
  const pengguna = await requireRole("akunLogin", "jalankan");
  const [semua, semuaLevel] = await Promise.all([ambilSemuaPengurus(), ambilSemuaLevel()]);

  // Petugas scan diatur di halaman Kepengurusan, jadi tidak ikut muncul di sini.
  const akun: BarisAkun[] = semua
    .filter((p) => !p.pesertaId)
    .map((p) => ({
      id: p.id,
      nama: p.nama,
      jabatan: p.jabatan,
      wilayah: p.wilayah,
      levelId: p.levelId,
      levelNama: p.level.nama,
      aksesPenuh: p.level.aksesPenuh,
      aktif: p.aktif,
      email: p.email,
    }));

  // Level Administrator hanya bisa dipilih Administrator; Petugas scan punya bagian sendiri.
  const pilihanLevel = semuaLevel.filter((l) => (pengguna.aksesPenuh || !l.aksesPenuh) && l.kode !== "petugas_scan");

  return <ManajemenPengguna akun={akun} pilihanLevel={pilihanLevel} pengurusIdSaya={pengguna.pengurusId} />;
}
