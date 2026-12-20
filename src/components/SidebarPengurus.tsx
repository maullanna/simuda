"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { LabelMelayang } from "@/components/LabelMelayang";
import { TombolAkunSaya } from "@/components/TombolAkunSaya";
import { TombolKeluar } from "@/components/TombolKeluar";
import { boleh, type HakPengguna } from "@/lib/hak-akses";
import { kelompokMenu, menuAktif } from "@/lib/menu";
import { VERSI } from "@/lib/versi";

// Data pengguna yang sedang masuk, dikirim dari layout (server) yang sudah memeriksa sesinya.
export type InfoPengguna = { nama: string; jabatan: string; wilayah: string } & HakPengguna;

// "use client" karena butuh usePathname untuk menandai menu yang sedang dibuka.
// State lebar/ciut dan laci HP disimpan di KerangkaPengurus, karena navbar juga memakainya.

const pegas = "duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]";

function Logo({ ciut }: { ciut: boolean }) {
  return (
    <div className={`flex items-center gap-3 py-2 ${ciut ? "justify-center" : "px-4"}`}>
      <div className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-lg font-extrabold text-on-primary">S</div>
      {!ciut && (
        <div className="whitespace-nowrap leading-tight">
          <p className="flex items-baseline gap-1.5 font-extrabold">
            SIMUDA <span className="rounded-md bg-surface-highest px-1.5 py-px text-[10px] font-bold text-on-surface-variant">{`v${VERSI}`}</span>
          </p>
          <p className="text-xs text-on-surface-variant">Bendlay 2 & 4</p>
        </div>
      )}
    </div>
  );
}

function IsiSidebar({ ciut, pengguna, saatNavigasi }: { ciut: boolean; pengguna: InfoPengguna; saatNavigasi?: () => void }) {
  const pathname = usePathname();
  // Grup yang sedang ditutup. Kondisi awal kosong = semua grup terbuka (KONSEP 4.1).
  const [grupTertutup, setGrupTertutup] = useState<Record<string, boolean>>({});

  const daftarKelompok = kelompokMenu.map((k) => ({ ...k, item: k.item.filter((m) => boleh(pengguna, m.fitur, "lihat")) })).filter((k) => k.item.length > 0);

  return (
    <>
      <nav className="mt-4 flex flex-col gap-4">
        {/* Hanya menu yang boleh dilihat peran ini (server tetap memeriksa ulang di tiap halaman) */}
        {daftarKelompok.map((kelompok, i) => {
          // Dropdown hanya berlaku saat sidebar lebar; saat diciutkan semua ikon tetap tampil.
          const tutup = !ciut && Boolean(grupTertutup[kelompok.judul]);
          return (
            <div key={kelompok.judul} className="flex flex-col">
              {ciut ? (
                i > 0 && <div className="mx-auto mb-3 h-px w-8 bg-outline-variant" />
              ) : (
                <button
                  type="button"
                  aria-expanded={!tutup}
                  onClick={() => setGrupTertutup((t) => ({ ...t, [kelompok.judul]: !t[kelompok.judul] }))}
                  className="group/header flex items-center justify-between gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/80 transition-colors hover:bg-surface-high hover:text-on-surface-variant"
                >
                  <span className="whitespace-nowrap">{kelompok.judul}</span>
                  <ChevronDown size={14} strokeWidth={2.5} className={`shrink-0 transition-transform duration-300 ${tutup ? "-rotate-90" : ""}`} />
                </button>
              )}

              {/* Tinggi dianimasikan lewat grid-template-rows agar buka/tutup terasa halus */}
              <div className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.2,0,0,1)] ${tutup ? "grid-rows-[0fr]" : "grid-rows-[1fr]"} ${ciut ? "" : "mt-1"}`}>
                <div className="flex flex-col gap-1 overflow-hidden">
                  {kelompok.item.map((item) => {
                    const aktif = menuAktif(pathname, item.href);
                    const Ikon = item.ikon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={saatNavigasi}
                        aria-current={aktif ? "page" : undefined}
                        className={`group relative flex h-11 items-center gap-3 rounded-full text-sm font-semibold transition-colors ${ciut ? "mx-auto w-14 justify-center" : "px-4"} ${
                          aktif ? "bg-secondary-container text-on-secondary-container" : "text-on-surface-variant hover:bg-surface-high"
                        }`}
                      >
                        {/* Saat hover, ikon membesar sedikit dengan pantulan pegas */}
                        <Ikon size={20} strokeWidth={aktif ? 2.25 : 1.75} className={`shrink-0 transition-transform ${pegas} group-hover:scale-110 ${ciut ? "" : "group-hover:translate-x-0.5"}`} />
                        {ciut ? (
                          <LabelMelayang teks={item.segera ? `${item.label} (segera)` : item.label} />
                        ) : (
                          <span className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap">
                            {item.label}
                            {item.segera && <span className="ml-auto rounded-md bg-warning-container px-1.5 py-px text-[10px] font-bold text-on-warning-container">Segera</span>}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      {ciut ? (
        <div className="mt-auto flex flex-col items-center gap-2">
          <div className="group relative grid size-11 place-items-center rounded-full bg-surface-mid text-sm font-bold">
            {pengguna.nama.charAt(0)}
            <LabelMelayang teks={`${pengguna.nama} · ${pengguna.jabatan}`} />
          </div>
          <TombolAkunSaya saatNavigasi={saatNavigasi} />
          <TombolKeluar />
        </div>
      ) : (
        <div className="mt-auto flex items-center gap-2 whitespace-nowrap rounded-3xl bg-surface-mid py-3 pl-4 pr-2">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{pengguna.nama}</p>
            <p className="truncate text-xs text-on-surface-variant">
              {pengguna.jabatan} · {pengguna.wilayah}
            </p>
          </div>
          <TombolAkunSaya posisiLabel="bawah" saatNavigasi={saatNavigasi} />
          <TombolKeluar posisiLabel="bawah" />
        </div>
      )}
    </>
  );
}

export function SidebarPengurus({ ciut, laciTerbuka, tutupLaci, pengguna }: { ciut: boolean; laciTerbuka: boolean; tutupLaci: () => void; pengguna: InfoPengguna }) {
  return (
    <>
      {/* HP: laci menu yang muncul dari kiri (selalu lebar), dibuka dari tombol ☰ di navbar */}
      {laciTerbuka && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-scrim/40" onClick={tutupLaci} />
          <aside className="muncul absolute inset-y-0 left-0 flex w-72 flex-col overflow-y-auto rounded-r-[28px] bg-surface-low p-3">
            <div className="flex items-center justify-between">
              <Logo ciut={false} />
              <button type="button" aria-label="Tutup menu" onClick={tutupLaci} className="grid size-12 place-items-center rounded-full hover:bg-surface-high">
                <X size={22} />
              </button>
            </div>
            <IsiSidebar ciut={false} pengguna={pengguna} saatNavigasi={tutupLaci} />
          </aside>
        </div>
      )}

      {/* Laptop: sidebar tetap di kiri, bisa diciutkan jadi ikon saja lewat navbar */}
      <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-surface-low p-3 transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)] lg:flex ${ciut ? "w-20" : "w-72 overflow-y-auto overflow-x-hidden"}`}>
        <Logo ciut={ciut} />
        <IsiSidebar ciut={ciut} pengguna={pengguna} />
      </aside>
    </>
  );
}
