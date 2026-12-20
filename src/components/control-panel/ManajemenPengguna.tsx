"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Ban, Eye, KeyRound, LoaderCircle, Pencil, Plus, RotateCcw, Search, UserRoundPlus } from "lucide-react";
import { tambahPengurusDanAkun } from "@/app/(pengurus)/kepengurusan/aksi";
import { Dialog } from "@/components/Dialog";
import { FormPengurus } from "@/components/kepengurusan/AksiKepengurusan";
import { BagianAkses, FormBuatAkun, FormResetSandi, KataSandiJadi, type InfoAkun } from "@/components/kepengurusan/AksiAkun";
import { KolomKataSandi } from "@/components/KolomKataSandi";
import { PilihanSegmen } from "@/components/PilihanSegmen";
import { periksaPengurus, type LevelRingkas, type Pengurus } from "@/lib/kepengurusan";

// Bentuk data yang dikirim halaman server. Diringkas supaya komponen ini tidak
// mengimpor tipe dari modul khusus server (lib/data).
export type BarisAkun = {
  id: string;
  nama: string;
  jabatan: string;
  wilayah: string;
  levelId: string;
  levelNama: string;
  aksesPenuh: boolean;
  aktif: boolean;
  email: string | null;
};

// Dua huruf pertama nama untuk lingkaran avatar (KH/Ust di depan nama dibuang).
function inisial(nama: string): string {
  const kata = nama
    .replace(/^(KH|Ust|Ustzh)\.\s*/i, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return ((kata[0]?.[0] ?? "?") + (kata[1]?.[0] ?? "")).toUpperCase();
}

// Tombol kecil di kolom Aksi.
function TombolAksi({ onClick, icon, children, nada = "netral" }: { onClick: () => void; icon: ReactNode; children: ReactNode; nada?: "netral" | "bahaya" }) {
  const warna = nada === "bahaya" ? "text-error hover:bg-error-container" : "text-on-surface-variant hover:bg-surface-highest hover:text-on-surface";
  return (
    <button type="button" onClick={onClick} className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-outline-variant px-3 text-xs font-semibold transition-colors ${warna}`}>
      {icon}
      {children}
    </button>
  );
}

// Form "Tambah akun": buat pengurus baru (nama, jabatan, wilayah, level) sekaligus akun loginnya.
function FormTambahAkun({ pilihanLevel, selesai }: { pilihanLevel: LevelRingkas[]; selesai: () => void }) {
  const [sandi, setSandi] = useState("");
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [umum, setUmum] = useState<string>();
  const [proses, setProses] = useState(false);
  const [jadi, setJadi] = useState<{ email: string; sandi: string } | null>(null);

  async function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nilai = {
      nama: String(form.get("nama") ?? ""),
      jabatan: String(form.get("jabatan") ?? ""),
      wilayah: String(form.get("wilayah") ?? ""),
      levelId: String(form.get("levelId") ?? ""),
    };
    // Pemeriksaan cepat di browser; server memeriksa ulang dengan Zod.
    const g: Record<string, string> = {};
    for (const [k, v] of Object.entries(periksaPengurus(nilai))) if (v) g[k] = v;
    const email = String(form.get("email") ?? "")
      .trim()
      .toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) g.email = "Format email belum benar";
    if (sandi.length < 8) g.kataSandi = "Kata sandi minimal 8 karakter";
    setGalat(g);
    setUmum(undefined);
    if (Object.keys(g).length > 0) return;

    setProses(true);
    try {
      const hasil = await tambahPengurusDanAkun(form);
      if (!hasil.ok) {
        setGalat(hasil.galat ?? {});
        setUmum(hasil.galat ? undefined : hasil.pesan);
        return;
      }
      setJadi({ email, sandi });
    } catch {
      setUmum("Gagal menyimpan. Periksa koneksi internet lalu coba lagi.");
    } finally {
      setProses(false);
    }
  }

  if (jadi) return <KataSandiJadi judul="Akun dibuat" email={jadi.email} sandi={jadi.sandi} tutup={selesai} />;

  return (
    <form
      noValidate
      onSubmit={simpan}
      onInput={(e) => {
        const nama = (e.target as HTMLElement & { name?: string }).name;
        if (nama && galat[nama]) setGalat((g) => ({ ...g, [nama]: "", umum: "" }));
        setUmum(undefined);
      }}
      className="flex flex-col gap-5"
    >
      {umum && (
        <p role="alert" className="rounded-2xl bg-error-container px-4 py-3 text-sm text-on-error-container">
          {umum}
        </p>
      )}
      <md-outlined-text-field name="nama" label="Nama lengkap" error={Boolean(galat.nama)} error-text={galat.nama} className="w-full" />
      <md-outlined-text-field name="jabatan" label="Jabatan" placeholder="Contoh: Seksi Acara" error={Boolean(galat.jabatan)} error-text={galat.jabatan} className="w-full" />
      <PilihanSegmen
        label="Wilayah"
        name="wilayah"
        error={galat.wilayah}
        pilihan={[
          { nilai: "Pimpinan", label: "Pimpinan" },
          { nilai: "Bendlay 2", label: "Bendlay 2" },
          { nilai: "Bendlay 4", label: "Bendlay 4" },
        ]}
      />
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-on-surface-variant">User Level (menentukan hak akses)</span>
        <select name="levelId" defaultValue="" className={`h-14 cursor-pointer rounded-[4px] border bg-transparent px-4 text-on-surface outline-none focus:border-2 focus:border-primary ${galat.levelId ? "border-error" : "border-outline"}`}>
          <option value="" disabled>
            Pilih level
          </option>
          {pilihanLevel.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nama}
              {l.aksesPenuh ? " (akses penuh)" : ""}
            </option>
          ))}
        </select>
        {galat.levelId && <span className="px-4 text-xs text-error">{galat.levelId}</span>}
      </label>
      <md-outlined-text-field name="email" label="Email untuk masuk" type="email" autocomplete="off" error={Boolean(galat.email)} error-text={galat.email} className="w-full" />
      <KolomKataSandi name="kataSandi" label="Kata sandi awal" nilai={sandi} ubah={setSandi} galat={galat.kataSandi} bolehAcak />
      <div className="flex justify-end gap-2">
        <md-text-button type="button" onClick={selesai}>
          Batal
        </md-text-button>
        <md-filled-button has-icon type="submit" disabled={proses}>
          {proses ? <LoaderCircle slot="icon" size={18} className="animate-spin" /> : <UserRoundPlus slot="icon" size={18} />}
          {proses ? "Menyimpan..." : "Tambah akun"}
        </md-filled-button>
      </div>
    </form>
  );
}

function DetailAkun({ baris }: { baris: BarisAkun }) {
  const barisData: [string, string][] = [
    ["Nama", baris.nama],
    ["Jabatan", baris.jabatan],
    ["Wilayah", baris.wilayah],
    ["User Level", baris.aksesPenuh ? `${baris.levelNama} (akses penuh)` : baris.levelNama],
    ["Email", baris.email ?? "Belum punya akun"],
    ["Status", baris.aktif ? "Aktif" : "Nonaktif"],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-2xl bg-surface-mid px-4 py-3 text-sm">
      {barisData.map(([label, nilai]) => (
        <div key={label} className="contents">
          <dt className="text-on-surface-variant">{label}</dt>
          <dd className="break-all font-semibold">{nilai}</dd>
        </div>
      ))}
    </dl>
  );
}

type KeadaanDialog = { jenis: "tambah" } | { jenis: "detail" | "edit" | "sandi" | "akses"; baris: BarisAkun } | null;

// User Management (KONSEP 5.11b): pusat kelola akun login pengurus. Hanya dibuka Administrator
// (atau level yang diberi hak akunLogin). Tombol "Tambah akun" membuat pengurus + akun sekaligus.
export function ManajemenPengguna({ akun, pilihanLevel, pengurusIdSaya }: { akun: BarisAkun[]; pilihanLevel: LevelRingkas[]; pengurusIdSaya: string }) {
  const [cari, setCari] = useState("");
  const [tab, setTab] = useState("aktif"); // "aktif" | "nonaktif" | id level
  const [dialog, setDialog] = useState<KeadaanDialog>(null);
  const tutup = () => setDialog(null);

  const aktif = akun.filter((a) => a.aktif);
  const nonaktif = akun.filter((a) => !a.aktif);
  const tabLevel = pilihanLevel.map((l) => ({ id: l.id, nama: l.nama, jumlah: aktif.filter((a) => a.levelId === l.id).length })).filter((l) => l.jumlah > 0);

  let daftar = tab === "aktif" ? aktif : tab === "nonaktif" ? nonaktif : aktif.filter((a) => a.levelId === tab);
  const q = cari.trim().toLowerCase();
  if (q) daftar = daftar.filter((a) => [a.nama, a.email ?? "", a.jabatan, a.wilayah, a.levelNama].some((t) => t.toLowerCase().includes(q)));

  const tabKelas = (aktifTab: boolean) =>
    `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${aktifTab ? "bg-primary text-on-primary" : "bg-surface-high text-on-surface-variant hover:bg-surface-highest"}`;

  let judul = "";
  if (dialog?.jenis === "tambah") judul = "Tambah akun";
  else if (dialog?.jenis === "detail") judul = `Detail ${dialog.baris.nama}`;
  else if (dialog?.jenis === "edit") judul = "Ubah pengurus";
  else if (dialog?.jenis === "sandi") judul = dialog.baris.email ? "Reset kata sandi" : "Buat akun";
  else if (dialog?.jenis === "akses") judul = dialog.baris.aktif ? "Cabut akses" : "Pulihkan akses";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="sr-only">User Management</h1>
          <p className="text-on-surface-variant">
            {aktif.length} akun aktif dari {akun.length} pengurus. Tambah akun per orang, pilih User Level, reset kata sandi, dan nonaktifkan akun yang sudah tidak dipakai.
          </p>
        </div>
        <md-filled-button has-icon type="button" onClick={() => setDialog({ jenis: "tambah" })}>
          <Plus slot="icon" size={18} />
          Tambah akun
        </md-filled-button>
      </header>

      <section className="flex flex-col gap-4 rounded-[28px] bg-surface-low p-4 sm:p-5">
        <label className="flex h-12 items-center gap-3 rounded-full bg-surface-mid px-4">
          <Search size={18} className="shrink-0 text-on-surface-variant" />
          <input value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama, email, jabatan, atau wilayah" className="h-full w-full bg-transparent text-sm outline-none placeholder:text-on-surface-variant" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTab("aktif")} className={tabKelas(tab === "aktif")}>
            Semua aktif <span className="opacity-70">{aktif.length}</span>
          </button>
          {tabLevel.map((l) => (
            <button key={l.id} type="button" onClick={() => setTab(l.id)} className={tabKelas(tab === l.id)}>
              {l.nama} <span className="opacity-70">{l.jumlah}</span>
            </button>
          ))}
          <button type="button" onClick={() => setTab("nonaktif")} className={tabKelas(tab === "nonaktif")}>
            Nonaktif <span className="opacity-70">{nonaktif.length}</span>
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-[28px] bg-surface-low">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="bg-primary text-on-primary">
              <tr>
                <th className="w-14 px-4 py-3 font-bold">No</th>
                <th className="px-4 py-3 font-bold">Akun</th>
                <th className="px-4 py-3 font-bold">User Level</th>
                <th className="px-4 py-3 font-bold">Wilayah</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {daftar.map((a, i) => {
                const diriSendiri = a.id === pengurusIdSaya;
                return (
                  <tr key={a.id} className={a.aktif ? "" : "opacity-60"}>
                    <td className="px-4 py-3 text-on-surface-variant">{i + 1}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">{inisial(a.nama)}</span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate font-bold">
                            {a.nama}
                            {diriSendiri && <span className="shrink-0 rounded-md bg-secondary-container px-1.5 py-0.5 text-[10px] font-bold text-on-secondary-container">Anda</span>}
                          </p>
                          <p className="truncate text-xs text-on-surface-variant">{a.email ?? "Belum punya akun"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {a.levelNama}
                      {a.aksesPenuh && !diriSendiri && <span className="block text-xs text-on-surface-variant">akses penuh</span>}
                    </td>
                    <td className="px-4 py-3 text-on-surface-variant">{a.wilayah}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${a.aktif ? "bg-primary-container text-on-primary-container" : "bg-error-container text-on-error-container"}`}>
                        {a.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <TombolAksi icon={<Eye size={15} />} onClick={() => setDialog({ jenis: "detail", baris: a })}>
                          Detail
                        </TombolAksi>
                        <TombolAksi icon={<Pencil size={15} />} onClick={() => setDialog({ jenis: "edit", baris: a })}>
                          Edit
                        </TombolAksi>
                        {!diriSendiri && (
                          <TombolAksi icon={<KeyRound size={15} />} onClick={() => setDialog({ jenis: "sandi", baris: a })}>
                            Password
                          </TombolAksi>
                        )}
                        {!diriSendiri &&
                          (a.aktif ? (
                            <TombolAksi nada="bahaya" icon={<Ban size={15} />} onClick={() => setDialog({ jenis: "akses", baris: a })}>
                              Nonaktifkan
                            </TombolAksi>
                          ) : (
                            <TombolAksi icon={<RotateCcw size={15} />} onClick={() => setDialog({ jenis: "akses", baris: a })}>
                              Aktifkan
                            </TombolAksi>
                          ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-outline-variant px-4 py-3 text-xs text-on-surface-variant">
          {daftar.length} dari {akun.length} akun ditampilkan
        </p>
        {daftar.length === 0 && <p className="px-4 pb-5 text-sm text-on-surface-variant">Belum ada akun yang cocok.</p>}
      </section>

      <Dialog terbuka={dialog !== null} tutup={tutup} judul={judul} keterangan={dialog?.jenis === "edit" && dialog.baris.email ? dialog.baris.email : undefined}>
        {dialog?.jenis === "tambah" && <FormTambahAkun pilihanLevel={pilihanLevel} selesai={tutup} />}
        {dialog?.jenis === "detail" && <DetailAkun baris={dialog.baris} />}
        {dialog?.jenis === "edit" && <FormPengurus pengurus={kePengurus(dialog.baris)} pilihanLevel={pilihanLevel} selesai={tutup} />}
        {dialog?.jenis === "sandi" && (dialog.baris.email ? <FormResetSandi akun={keInfoAkun(dialog.baris)} email={dialog.baris.email} selesai={tutup} /> : <FormBuatAkun akun={keInfoAkun(dialog.baris)} tutup={tutup} />)}
        {dialog?.jenis === "akses" && <BagianAkses akun={keInfoAkun(dialog.baris)} selesai={tutup} />}
      </Dialog>
    </div>
  );
}

function kePengurus(b: BarisAkun): Pengurus {
  return { id: b.id, nama: b.nama, jabatan: b.jabatan, wilayah: b.wilayah, levelId: b.levelId };
}

function keInfoAkun(b: BarisAkun): InfoAkun {
  return { id: b.id, nama: b.nama, email: b.email, aktif: b.aktif };
}
