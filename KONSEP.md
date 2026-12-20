# Konsep SIMUDA (Sistem Informasi Muda/i)

Sistem absensi dan manajemen pengajian muda/i Bendlay 2 & Bendlay 4.
Dokumen ini adalah acuan utama untuk pengembangan. Kalau ada keputusan baru, perbarui dokumen ini dulu sebelum mengubah kode.

Terakhir diperbarui: 19 Desember 2026

---

## 1. Ringkasan

**Masalah yang diselesaikan** (hasil rapat kepengurusan):

- Data muda/i tercecer, belum ada satu daftar lengkap.
- Absensi masih manual, lama, dan catatannya mudah hilang.
- Jadwal dan materi pengajian tidak terdokumentasi.
- Rekap bulanan sulit dibuat.
- Tugas dan akses tiap pengurus belum jelas.
- Pemasukan dan pengeluaran sodaqoh belum tercatat rapi.
- Hasil musyawarah tidak ada tindak lanjutnya.
- Belum ada saluran masukan dari peserta.
- Pengurus sering tidak sadar ada peserta yang mulai jarang hadir.

**Solusi:** satu aplikasi web yang bisa dibuka lewat HP, untuk pengurus dan peserta.
Peserta absen cukup dengan menunjukkan kartu QR, tanpa mengisi form.

---

## 2. Kondisi organisasi

| Hal                 | Ketentuan                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Jumlah peserta      | Sekitar 70 orang                                                                                                             |
| Frekuensi pengajian | 3 kali seminggu                                                                                                              |
| Pengajian           | Bersama untuk Bendlay 2 dan Bendlay 4                                                                                        |
| Kepengurusan        | Terpisah: Bendlay 2 dan Bendlay 4                                                                                            |
| Putra dan putri     | Selalu dipisah                                                                                                               |
| Kategori            | Pra-remaja (15 tahun ke bawah), Remaja (16–18 tahun), dan Pra-nikah (19 tahun ke atas), dihitung otomatis dari tanggal lahir |
| Sasaran pengajian   | Bisa khusus pra-remaja, khusus remaja, khusus pra-nikah, atau gabungan                                                       |
| Penanggung jawab    | Ketua Muda/i                                                                                                                 |

---

## 3. Peran pengguna dan hak akses

Setiap pengurus punya **jabatan** (tulisan yang tampil, misalnya "Wakil Ketua 1" atau "Penerobos") dan satu **peran di sistem** (yang menentukan apa yang boleh dibuka dan diubah). Hak akses diperiksa di server untuk setiap tindakan, tidak cukup dengan menyembunyikan tombol.

### 3.1 Level pengguna

Hak akses diatur **per level**. Setiap pengurus dipilihkan satu level; kalau hak sebuah level diubah, semua pengurus di level itu ikut berubah.

- **Level bawaan** di bawah ini dibuat otomatis dengan hak awal sesuai tabel 3.2.
- **Administrator bisa menambah level baru** (contoh: Penerobos, Keputrian), mengganti nama, dan mencentang hak aksesnya di **Control panel** (halaman User Level dan Management Permission).
- **Level Administrator terkunci:** selalu akses penuh dan tidak bisa diubah atau dihapus.
- **Hanya Administrator** yang boleh mengatur level dan memberi level Administrator. Tidak ada yang bisa mengubah levelnya sendiri.
- **Fitur Control panel** (User Management, User Level, Management Permission, Backup) **bisa diberikan ke level lain secara manual** oleh Administrator. Defaultnya **mati** — tidak ada level selain Administrator yang otomatis mendapatkannya. Hanya **Hapus permanen** yang tetap khusus Administrator.
- **Level Administrator (Super Admin) selalu akses penuh** dan terkunci di area ini: haknya tidak bisa dikurangi dari halaman Management Permission (checkbox read-only, tidak ada simpan yang bisa mencabut haknya).
- **Pagar tambahan** saat mencentang Control panel: tidak boleh mengubah level Administrator dan tidak boleh mengubah level milik sendiri (lihat 3.1b dan 5.11b).
- Level yang masih dipakai pengurus tidak bisa dihapus. Setiap perubahan level tercatat di `audit_log`.

| Level bawaan      | Dipegang oleh                          | Fokus                                          |
| ----------------- | -------------------------------------- | ---------------------------------------------- |
| Administrator     | Pengembang/pengelola sistem            | Seluruh aplikasi, termasuk akun dan pengaturan |
| Kyai              | Pimpinan                               | Memantau semua, tidak mengubah data            |
| Wakil             | Pimpinan (wakil Kyai)                  | Mengelola kegiatan dan kepengurusan            |
| Ketua             | Ketua dan Wakil Ketua 1/2 tiap wilayah | Mengelola kegiatan dan kepengurusan            |
| Sekretaris        | Sekretaris tiap wilayah                | Peserta, absensi, jadwal, rekap, musyawarah    |
| Bendahara         | Bendahara tiap wilayah                 | Sodaqoh (pemasukan dan pengeluaran)            |
| Pengurus          | Penerobos, Keputrian, seksi lain       | Scan, izin, menghubungi peserta di wilayahnya  |
| Petugas scan      | Muda/i yang digilir                    | Hanya layar Scanner                            |
| Peserta (tahap 2) | Muda/i                                 | Data dan kartu sendiri, jadwal, kirim masukan  |

### 3.1b Portal (tampilan per level)

Portal dan permission adalah **dua hal berbeda**:

- **Portal** menentukan **tampilan / jalur masuk** setelah pengguna login: shell UI mana yang dibuka.
- **Permission** menentukan **menu dan aksi** yang muncul di dalam portal itu (bagian 3.2).

SIMUDA punya **tiga portal**:

| Portal           | Untuk level                                                        | Tampilan                                                            |
| ---------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| **Pengurus**     | Administrator, Kyai, Wakil, Ketua, Sekretaris, Bendahara, Pengurus | Shell utama dengan sidebar; menu disaring sesuai centang permission |
| **Petugas scan** | Petugas scan                                                       | Ringkas: hanya layar Scanner                                        |
| **Peserta**      | Peserta (muda/i)                                                   | App HP: beranda peserta, jadwal, materi, kartu                      |

Aturan portal:

- Portal disimpan **per level** (`LevelPengguna.portal`). Setiap level diarahkan ke satu portal.
- Mengubah portal sebuah level mengubah **tampilan** pengguna di level itu, **tanpa** mengubah centang permission-nya.
- **Portal Petugas scan dan Peserta tidak membawa Control panel.** Fitur Control panel tidak tersedia untuk kedua portal itu (bukan sekadar tidak dicentang, tetapi memang tidak ditampilkan). Hanya portal **Pengurus** yang bisa punya area Control panel.

### 3.2 Hak akses awal per fitur

Kode: **L** = lihat, **T** = tambah, **U** = ubah, **S** = suspend dan pulihkan (lihat 3.3), **Ya** = boleh menjalankan, **–** = tidak ada akses. Administrator selalu punya semua hak, ditambah **H** = hapus permanen (hanya Administrator, lihat 3.4).

| Fitur                                                          | Admin | Kyai | Wakil | Ketua | Sekretaris | Bendahara            | Pengurus             | Petugas scan     | Peserta                          |
| -------------------------------------------------------------- | ----- | ---- | ----- | ----- | ---------- | -------------------- | -------------------- | ---------------- | -------------------------------- |
| **Beranda**                                                    |       |      |       |       |            |                      |                      |                  |                                  |
| Beranda pengurus                                               | L     | L    | L     | L     | L          | L                    | L                    | –                | Beranda sendiri                  |
| **Peserta**                                                    |       |      |       |       |            |                      |                      |                  |                                  |
| Data pemuda/i                                                  | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | Data sendiri: L, U (no HP, foto) |
| Data Bapak & Ibu                                               | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | –                                |
| Data Caberawit (PAUD–kelas 6)                                  | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | –                                |
| Impor peserta dari Excel                                       | Ya    | –    | Ya    | Ya    | Ya         | –                    | –                    | –                | –                                |
| Kartu: cetak, ganti kartu hilang                               | LTS   | L    | LTS   | LTS   | LTS        | –                    | –                    | –                | Kartu sendiri: L                 |
| Biodata muda/i (profil untuk Tim PnKB)                         | LU    | –    | –     | –     | –          | –                    | –                    | –                | Data sendiri: L, U               |
| **Absensi**                                                    |       |      |       |       |            |                      |                      |                  |                                  |
| Daftar hadir per sesi                                          | L     | L    | L     | L     | L          | L                    | L                    | Sesi yang dibuka | –                                |
| Buka dan tutup sesi                                            | Ya    | –    | Ya    | Ya    | Ya         | –                    | Ya                   | –                | –                                |
| Scan kehadiran                                                 | Ya    | –    | Ya    | Ya    | Ya         | Ya                   | Ya                   | Ya               | –                                |
| Input manual dan catat izin                                    | T     | –    | T     | T     | T          | –                    | T                    | –                | Tahap 2: ajukan izin sendiri     |
| Koreksi kehadiran (ubah status, batalkan scan salah)           | US    | –    | US    | US    | US         | –                    | –                    | –                | –                                |
| **Jadwal dan materi**                                          |       |      |       |       |            |                      |                      |                  |                                  |
| Sesi pengajian                                                 | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | L (jadwalnya sendiri)            |
| Materi dan lampiran                                            | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | L                                |
| Pemateri                                                       | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | –                                |
| **Rekap**                                                      |       |      |       |       |            |                      |                      |                  |                                  |
| Rekap dan grafik kehadiran                                     | L     | L    | L     | L     | L          | L                    | L (wilayahnya)       | –                | –                                |
| Unduh rekap Excel/PDF                                          | Ya    | Ya   | Ya    | Ya    | Ya         | –                    | –                    | –                | –                                |
| Perlu dihubungi (tandai sudah dihubungi)                       | LU    | L    | LU    | LU    | LU         | –                    | LU (wilayahnya)      | –                | –                                |
| **Sodaqoh**                                                    |       |      |       |       |            |                      |                      |                  |                                  |
| Pemasukan per pengajian (dua penghitung)                       | LTUS  | L    | L     | L     | –          | LTUS                 | –                    | –                | –                                |
| Pengeluaran (wajib foto nota)                                  | LTUS  | L    | L     | L     | –          | LTUS                 | –                    | –                | –                                |
| Riwayat perubahan sodaqoh                                      | L     | L    | L     | L     | –          | L                    | –                    | –                | –                                |
| **Musyawarah**                                                 |       |      |       |       |            |                      |                      |                  |                                  |
| Musyawarah: jadwal, agenda, hasil                              | LTUS  | L    | LTUS  | LTUS  | LTUS       | L                    | L                    | –                | –                                |
| Tindak lanjut                                                  | LTUS  | L    | LTUS  | LTUS  | LTUS       | L, U status tugasnya | L, U status tugasnya | –                | –                                |
| **Masukan**                                                    |       |      |       |       |            |                      |                      |                  |                                  |
| Masukan peserta                                                | LS    | L    | LS    | LS    | L          | –                    | –                    | –                | T (kirim)                        |
| **Kepengurusan**                                               |       |      |       |       |            |                      |                      |                  |                                  |
| Data pengurus                                                  | LTUS  | L    | LTUS  | LTUS  | –          | –                    | –                    | –                | –                                |
| Petugas scan: tunjuk dan cabut                                 | Ya    | –    | Ya    | Ya    | –          | –                    | –                    | –                | –                                |
| Data kelompok: desa, daerah, Kipok, Tim PnKB                   | LU    | L    | LU    | LU    | L          | –                    | –                    | –                | –                                |
| Akun saya: ganti kata sandi sendiri                            | Ya    | Ya   | Ya    | Ya    | Ya         | Ya                   | Ya                   | Ya               | Tahap 2 (OTP)                    |
| **Sistem**                                                     |       |      |       |       |            |                      |                      |                  |                                  |
| Riwayat perubahan semua modul                                  | L     | L    | L     | L     | –          | –                    | –                    | –                | –                                |
| **Control panel** (bisa dicentang manual per level; default –) |       |      |       |       |            |                      |                      |                  |                                  |
| User Management: akun login pengurus                           | Ya    | –    | –     | –     | –          | –                    | –                    | –                | –                                |
| User Level: kelola jenis level                                 | Ya    | –    | –     | –     | –          | –                    | –                    | –                | –                                |
| Management Permission: matriks hak akses per fitur             | Ya    | –    | –     | –     | –          | –                    | –                    | –                | –                                |
| Backup                                                         | Ya    | –    | –     | –     | –          | –                    | –                    | –                | –                                |

Catatan:

- Petugas scan adalah muda/i yang juga peserta. Satu orang bisa punya peran peserta dan petugas scan sekaligus.
- Peran petugas scan bisa diberikan dan dicabut kapan saja, karena digilir.
- Administrator tidak termasuk struktur pengurus Bendlay 2/4. Data dan akun Administrator hanya bisa diubah oleh Administrator.
- Tidak ada yang bisa men-suspend akun atau mengubah perannya sendiri.
- "Wilayahnya" berarti hanya peserta di wilayah (Bendlay 2 atau 4) tempat pengurus itu bertugas.
- Tabel ini adalah **hak awal** level bawaan. Hak yang berlaku sesungguhnya diatur Administrator di halaman Level pengguna.
- Baris **Control panel** default mati untuk semua level selain Administrator, tetapi **bisa dicentang manual** oleh Administrator untuk level lain (KONSEP 3.1 & 5.11b). Level Administrator sendiri selalu penuh dan terkunci.

### 3.3 Suspend, bukan hapus

Pengurus tidak punya tombol hapus. Data yang salah, sudah tidak dipakai, atau dibatalkan cukup **di-suspend**, supaya riwayat selalu utuh dan bisa dilacak.

1. **Wajib alasan.** Setiap suspend mencatat siapa, kapan, dan alasannya di `audit_log`.
2. **Tidak dihitung, tapi tetap ada.** Data yang di-suspend tidak tampil di daftar biasa dan tidak ikut dihitung (saldo, rekap, jumlah peserta sasaran). Data itu tetap bisa dilihat lewat filter "Disuspend".
3. **Bisa dipulihkan.** Yang boleh memulihkan sama dengan yang boleh men-suspend (kode S di tabel 3.2), juga dengan alasan.
4. **Mengubah data penting juga wajib alasan:** sodaqoh, kehadiran, dan data peserta. Nilai lama dan baru tersimpan.

Arti suspend untuk tiap data:

| Data                         | Saat di-suspend                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| Peserta                      | Tidak aktif (pindah, menikah, berhenti). Kartunya tidak bisa dipakai scan. Riwayat kehadiran tetap ada |
| Kartu                        | Tidak berlaku (hilang atau rusak), diganti kartu baru                                                  |
| Pengurus dan akun login      | Tidak bisa masuk, semua sesi login dikeluarkan                                                         |
| Petugas scan                 | Peran dicabut, bisa ditunjuk lagi kapan saja                                                           |
| Sesi pengajian               | Batal. Tidak dihitung di rekap                                                                         |
| Kehadiran                    | Catatan salah (misalnya salah scan) dibatalkan                                                         |
| Materi, lampiran, pemateri   | Disembunyikan dari peserta dan daftar                                                                  |
| Sodaqoh                      | Tidak dihitung ke saldo, tetap terlihat di riwayat                                                     |
| Musyawarah dan tindak lanjut | Dibatalkan                                                                                             |
| Masukan                      | Disembunyikan (misalnya isinya tidak pantas)                                                           |

Pengecualian: data contoh (bukan data asli) boleh dihapus sekali saat aplikasi mulai memakai data asli.

### 3.4 Hapus permanen (hanya Administrator)

Hapus permanen hanya ada untuk Administrator, untuk keadaan khusus seperti data ganda, data uji, atau permintaan penghapusan data pribadi. Pengamannya:

1. **Hanya data yang sudah di-suspend** yang bisa dihapus. Jadi selalu ada dua langkah: suspend dulu, baru hapus.
2. **Konfirmasi berlapis:** Administrator mengetik ulang nama data yang akan dihapus dan mengisi alasan.
3. **Jejak tetap ada:** salinan data yang dihapus disimpan di `audit_log` (aksi = hapus). Untuk permintaan penghapusan data pribadi, salinan itu tidak berisi nama, no HP, dan foto.
4. **`audit_log` tidak pernah bisa dihapus**, termasuk oleh Administrator.
5. Menghapus peserta ikut menghapus kartu dan riwayat kehadirannya, jadi rekap bulan-bulan lalu ikut berubah. Tampilan konfirmasi wajib memberi tahu hal ini.

---

## 4. Menu dan halaman

### 4.1 Pengurus (sidebar)

Sidebar dibagi empat grup: **Pengajian** (Beranda, Absensi, Jadwal & materi, Rekap), **Master data** (Pemuda/i, Bapak & Ibu, Caberawit), **Organisasi** (Sodaqoh, Musyawarah, Masukan, Kepengurusan), dan **Control panel** (User Management, User Level, Management Permission, Backup — default hanya Administrator, bisa diberikan manual ke level lain). Di tampilan, istilah "peserta" untuk muda/i ditulis **Pemuda/i**.

Setiap grup di sidebar berupa **menu yang bisa dibuka/tutup (dropdown)**, dengan item di dalamnya sebagai sub-menu, agar daftar tidak berantakan. Saat sidebar pertama kali dibuka, semua grup tampil terbuka (diputuskan 19 Desember 2026). Saat sidebar diciutkan jadi ikon, grup tidak memakai dropdown — semua ikon menu tetap tampil.

| Menu                  | URL                        | Isi                                                                                                                                                                                                                                                         |
| --------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Beranda               | `/dashboard`               | Pengajian hari ini (jumlah hadir putra dan putri), tombol buka scanner, ringkasan angka (peserta aktif, hadir terakhir, izin minggu ini, saldo sodaqoh), grafik kehadiran 8 pengajian terakhir, daftar perlu dihubungi, jadwal minggu ini, sodaqoh terbaru  |
| Pemuda/i              | `/peserta`                 | Master data muda/i. Tab Semua / Pra-remaja / Remaja / Pra-nikah, filter Putra/Putri dan Bendlay 2/4, pencarian nama, tabel peserta, tombol Impor Excel, Cetak kartu, Tambah peserta                                                                         |
| Bapak & Ibu           | `/bapak-ibu`               | Master data orang tua (Bapak dan Ibu) di Bendlay 2/4. **Menu disiapkan, isian menunggu kolom disepakati**                                                                                                                                                   |
| Caberawit             | `/caberawit`               | Master data anak-anak PAUD sampai kelas 6. **Menu disiapkan, isian menunggu kolom disepakati**                                                                                                                                                              |
| Absensi               | `/absensi`                 | Sesi hari ini dengan progres kehadiran, tombol buka scanner, input manual, tutup sesi, riwayat sesi, daftar izin tercatat                                                                                                                                   |
| Jadwal & materi       | `/jadwal`                  | Jadwal rutin, sesi mendatang (materi dan pemateri), catatan pengajian terakhir                                                                                                                                                                              |
| Rekap                 | `/rekap`                   | Rekap bulanan, filter kelompok dan kategori, grafik kehadiran, daftar perlu dihubungi, rincian sesi, unduh Excel/PDF                                                                                                                                        |
| Sodaqoh               | `/sodaqoh`                 | Saldo, pemasukan dan pengeluaran bulan ini, tabel transaksi dengan bukti nota, riwayat perubahan                                                                                                                                                            |
| Musyawarah            | `/musyawarah`              | Daftar musyawarah dan hasilnya, tindak lanjut (tugas, penanggung jawab, tenggat, status)                                                                                                                                                                    |
| Masukan               | `/masukan`                 | Masukan peserta, dengan nama atau tanpa nama                                                                                                                                                                                                                |
| Kepengurusan          | `/kepengurusan`            | Pimpinan (Kyai, Wakil), struktur pengurus Bendlay 2 / Bendlay 4, level tiap pengurus. Kelola akun login dipindah ke Control panel → User Management                                                                                                         |
| **Control panel**     |                            | **Hanya Administrator**                                                                                                                                                                                                                                     |
| User Management       | `/control-panel/pengguna`  | Daftar akun pengurus dalam tabel (No, Akun, User Level, Wilayah, Status, Aksi) dengan pencarian dan tab per level serta tab Nonaktif. Tambah pengurus baru **beserta akun loginnya**, lihat detail, ubah data, reset kata sandi, dan suspend/pulihkan akses |
| User Level            | `/control-panel/level`     | Daftar level, tambah level, centang hak akses per fitur (sebelumnya "Level pengguna")                                                                                                                                                                       |
| Management Permission | `/control-panel/hak-akses` | Matriks hak akses per fitur dan tindakan untuk tiap level                                                                                                                                                                                                   |
| Backup                | `/control-panel/backup`    | Menunggu keputusan (lihat bagian 13)                                                                                                                                                                                                                        |

### 4.2 Petugas scan

| Halaman | URL     | Isi                                                                                                                               |
| ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Scanner | `/scan` | Sesi yang sedang berlangsung, kamera, sapaan "Selamat datang, [nama]", jumlah hadir dan peserta sasaran, input manual, tutup sesi |

### 4.3 Peserta (tahap 2)

| Halaman         | URL                    | Isi                                                                                                                              |
| --------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Beranda peserta | `/app-peserta`         | Jumlah kehadiran tahun ini, pengajian berikutnya, tombol kabari izin, jadwal minggu ini                                          |
| Navigasi bawah  | –                      | Beranda, Jadwal, Materi, Kartu (QR di HP)                                                                                        |
| Biodata saya    | `/app-peserta/biodata` | Peserta melihat dan mengisi biodatanya sendiri (bagian 5.1b). Sebelum login peserta tersedia, biodata diinput oleh Administrator |

---

## 5. Fitur per modul

### 5.1 Data peserta

- Data: nama, jenis kelamin (putra/putri), wilayah (Bendlay 2/4), tanggal lahir, no HP, foto, status.
- Kategori pra-remaja/remaja/pra-nikah **tidak diisi manual**. Dihitung dari tanggal lahir, dan otomatis berpindah saat peserta berusia 16 dan 19 tahun.
- Status: aktif atau tidak aktif. Peserta tidak pernah dihapus.
- Impor dari Excel untuk data awal.

### 5.1b Biodata muda/i (profil untuk Tim PnKB)

Tujuan: saat muda/i sudah masuk usia pernikahan, Tim PnKB mudah mendapatkan profilnya. Semua isian boleh kosong, dilengkapi bertahap.

- **Biodata per orang:** nama ayah (untuk "bin/binti", otomatis sesuai putra/putri), tempat lahir, anak ke- dari - bersaudara, suku, tinggi (cm) dan berat (kg), golongan darah (A/B/AB/O), status pernikahan (belum menikah / sudah menikah), pendidikan (jenjang SD/SMP/SMA/SMK/D3/D4/S1/S2/S3/lainnya + jurusan atau keterangan, misalnya "S1 Informatika"), skill, pekerjaan, hobi, dapukan.
- **Data per kelompok (diisi sekali, berlaku untuk semua peserta di kelompok itu):** desa, daerah, Kipok (Kyai Kelompok), Tim PnKB kelompok, Tim PnKB desa, Tim PnKB daerah. Sambung "Klp" = wilayah peserta (Bendlay 2/4).
- **Halaman profil peserta** menampilkan biodata dan tombol **Salin profil**, yang menyalin teks dengan format "PROFIL BIODATA MUDA MUDI" untuk dikirim ke Tim PnKB.
- **Data sensitif:** biodata hanya bisa dilihat dan diubah oleh **pemiliknya sendiri** dan **Administrator**. Pengurus lain (termasuk Wakil, Ketua, Sekretaris) hanya melihat data dasar. Biodata tidak dicetak di kartu.

### 5.2 Kartu peserta

- Ukuran kartu standar (85,6 × 54 mm).
- Depan: logo, nama SIMUDA, foto, nama peserta, label putra/putri, wilayah, QR code.
- Belakang: cara memakai kartu, kontak pengurus kalau kartu hilang.
- **Tidak mencetak:** kategori (karena berubah sesuai usia), no HP, alamat.
- QR hanya berisi token acak. Kartu hilang: token lama dinonaktifkan, kartu baru dicetak.
- Cetak massal: PDF, 10 kartu per lembar A4.

### 5.3 Absensi

- Petugas memindai kartu peserta dengan kamera HP.
- Satu peserta hanya bisa tercatat sekali per sesi. Scan ulang menampilkan "sudah tercatat".
- Input manual untuk peserta yang lupa membawa kartu.
- Tahap berikutnya: alat tap kartu (NFC). Kartu tahap 1 adalah kartu biasa, jadi perlu dicetak ulang saat beralih.

### 5.4 Izin

- Tahap 1: peserta mengabari pengurus, lalu pengurus mencatat izin di sistem.
- Tahap 2: peserta mengajukan sendiri dari HP.
- Izin **tidak perlu persetujuan**. Langsung tercatat.
- Izin diajukan **sebelum pengajian dimulai**.
- Peserta yang sering izin berturut-turut ikut masuk daftar "perlu dihubungi".

### 5.5 Sesi pengajian

- Setiap sesi punya: tanggal, jam, jenis kelamin (putra/putri), sasaran (pra-remaja/remaja/pra-nikah/gabungan), pemateri, materi.
- Saat sesi ditutup, peserta sasaran yang belum tercatat hadir atau izin otomatis tercatat alpa.
- Peserta di luar sasaran yang ikut hadir tetap dicatat hadir (usulan, perlu dikonfirmasi).

### 5.6 Rekap dan perlu dihubungi

- Rekap per sesi dan per bulan, bisa difilter kelompok dan kategori.
- Unduh Excel dan PDF.
- Daftar "perlu dihubungi": peserta aktif yang tidak hadir di 2 pengajian terakhir, atau izin berturut-turut.
  Hanya terlihat oleh pengurus, dan ditujukan ke pengurus wilayah peserta tersebut.

### 5.7 Jadwal dan materi

- Jadwal rutin 3 kali seminggu.
- Materi dan pemateri diisi sebelum pengajian.
- Catatan materi diisi setelah pengajian, bisa disertai foto atau PDF.

### 5.8 Sodaqoh

- Pemasukan (infaq lemparan per sesi) dan pengeluaran wajib dicatat.
- Setiap pemasukan dicatat oleh dua penghitung.
- Setiap pengeluaran disertai foto nota.
- Saldo dihitung otomatis.
- Pengurus tidak bisa menghapus, hanya men-suspend (tidak dihitung ke saldo). Hapus permanen hanya oleh Administrator (bagian 3.4). Setiap perubahan tercatat beserta alasan.
- Yang mengelola: Bendahara (tambah, ubah, suspend). Kyai, Wakil, dan Ketua bisa melihat.

### 5.9 Musyawarah

- Jadwal, agenda, hasil musyawarah.
- Tindak lanjut: tugas, penanggung jawab, tenggat, status.

### 5.10 Masukan

- Peserta mengirim masukan tentang pengajian, dengan nama atau tanpa nama.

### 5.11 Kepengurusan

- Pimpinan: Kyai dan Wakil.
- Struktur pengurus Bendlay 2 dan Bendlay 4: jabatan, nama, peran di sistem.
- Kelola akun login (buat, reset kata sandi, suspend/pulihkan) berada di **Control panel → User Management**, bukan lagi di halaman Kepengurusan.

### 5.11b Control panel

Area kendali sistem, terpisah dari menu pengurus biasa. **Default hanya Administrator**, tetapi sebagian bisa diberikan ke level lain secara manual.

- **User Management:** daftar akun login pengurus beserta levelnya; buat akun, reset kata sandi, suspend/pulihkan akses.
- **User Level:** daftar level (Administrator, Kyai, …, dan level tambahan); tambah, ubah nama/keterangan, atur **portal** level, hapus level yang belum dipakai.
- **Management Permission:** mengatur hak akses tiap level (lihat/tambah/ubah/suspend/jalankan) dengan centang per fitur.
- **Backup:** (direncanakan) cadangan database; sementara memakai backup bawaan Neon, file .sql terjadwal menyusul (KONSEP 5.13).
- **Control Error Logs:** (direncanakan) belum dikerjakan; menyusul bersama Backup.

**Aturan otoritas (sesuai konsep Control Panel):**

1. **Administrator (Super Admin) pemilik mutlak.** Selalu akses penuh ke seluruh Control panel; haknya **tidak bergantung** pada centang manual.
2. **Hak Super Admin tidak bisa dikurangi** dari halaman Management Permission: checkbox untuk level Administrator bersifat **terkunci (read-only)**, dan tidak ada simpan yang bisa mencabut haknya.
3. **Level lain tidak otomatis mendapat Control panel.** Semua akses Control panel untuk level selain Administrator harus **diberikan manual** (default mati).
4. **Berbasis User Level, bukan peran hardcode.** Tiap level bisa punya kombinasi hak Control panel yang berbeda.
5. **Portal ≠ permission.** Mengubah portal mengubah tampilan; centang permission tetap mengikuti level itu. Portal Petugas scan/Peserta tidak membawa Control panel (KONSEP 3.1b).
6. **Pagar keras** saat mencentang: tidak boleh mengubah level **Administrator** dan tidak boleh mengubah **level milik sendiri**.
7. **Semua perubahan tercatat** di `audit_log`: siapa, level mana, hak yang diberikan/dicabut, dan kapan (IP/device menyusul bila diperlukan).

### 5.12 Notifikasi (tahap 3)

- Pengingat jadwal **sekali seminggu** lewat WhatsApp, berisi semua pengajian minggu itu.
- Login peserta dengan OTP lewat WhatsApp.
- Push notification ke HP sebagai tambahan.

### 5.13 Backup

- Backup database otomatis setiap minggu, terenkripsi.

---

## 6. Prinsip menjaga perasaan peserta

- Tidak ada peringkat, streak, atau persentase kehadiran di tampilan peserta.
- Tidak ada warna merah untuk ketidakhadiran.
- Peserta hanya melihat pencapaian positif: "Sudah hadir 18 kali tahun ini".
- Layar scanner menampilkan sapaan yang sama untuk semua orang.
- Peserta yang lama tidak hadir dihubungi pengurus secara pribadi, tidak ditegur oleh sistem.
- Pesan otomatis bernada mengajak, tidak pernah menyebut jumlah absen.
- Rekap yang dibagikan ke grup hanya berisi angka positif, tanpa daftar nama yang absen.

---

## 7. Skema data (konsep)

| Tabel               | Kolom utama                                                                                                                                                                                    | Catatan                                                                                                                                    |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `peserta`           | nama, jenis_kelamin, wilayah, tanggal_lahir, no_hp, foto_url, status, tanggal_bergabung, user_id                                                                                               | Kategori dihitung dari tanggal_lahir, tidak disimpan                                                                                       |
| `kartu`             | peserta_id, token, aktif, dibuat_at, dinonaktifkan_at                                                                                                                                          | Token unik, maksimal satu kartu aktif per peserta                                                                                          |
| `biodata_peserta`   | peserta_id, nama_ayah, tempat_lahir, anak_ke, jumlah_saudara, suku, tinggi_cm, berat_kg, golongan_darah, status_nikah, pendidikan_jenjang, pendidikan_jurusan, skill, pekerjaan, hobi, dapukan | Satu baris per peserta, terpisah dari `peserta` karena sensitif (bagian 5.1b)                                                              |
| `data_kelompok`     | wilayah, desa, daerah, kipok, tim_pnkb_kelompok, tim_pnkb_desa, tim_pnkb_daerah                                                                                                                | Satu baris per kelompok (Bendlay 2, Bendlay 4)                                                                                             |
| `pemateri`          | nama, keterangan                                                                                                                                                                               |                                                                                                                                            |
| `sesi_pengajian`    | tanggal, jam_mulai, jenis_kelamin, sasaran, pemateri_id, materi, catatan, status                                                                                                               | sasaran: pra-remaja / remaja / pra-nikah / gabungan. status: terjadwal / berlangsung / selesai / batal                                     |
| `kehadiran`         | sesi_id, peserta_id, status, metode, keterangan, dicatat_oleh, waktu                                                                                                                           | Unik per (sesi_id, peserta_id). status: hadir / izin / alpa. metode: qr / manual / izin                                                    |
| `lampiran`          | sesi_id, url, nama_file, tipe                                                                                                                                                                  | File disimpan di storage, database hanya menyimpan URL                                                                                     |
| `level_pengguna`    | kode, nama, keterangan, hak, akses_penuh                                                                                                                                                       | hak: daftar tindakan per fitur (hasil centang). kode terisi untuk level bawaan (admin, kyai, …, petugas_scan). akses_penuh = Administrator |
| `pengurus`          | user_id, nama, jabatan, wilayah, level_id, peserta_id, aktif                                                                                                                                   | Hak akses mengikuti level. peserta_id terisi untuk petugas scan                                                                            |
| `sodaqoh`           | tanggal, sesi_id, jenis, jumlah, keterangan, penghitung_1_id, penghitung_2_id, bukti_url, dicatat_oleh                                                                                         | jenis: pemasukan / pengeluaran. Jumlah dalam rupiah, bilangan bulat                                                                        |
| `audit_log`         | user_id, tabel, record_id, aksi, data_lama, data_baru, alasan, waktu                                                                                                                           | Wajib untuk setiap tambah, ubah, suspend, pulihkan, dan hapus. aksi: buat / ubah / suspend / pulihkan / hapus. Tidak pernah dihapus        |
| `musyawarah`        | tanggal, agenda, lokasi, hasil, notulis_id, status                                                                                                                                             |                                                                                                                                            |
| `tindak_lanjut`     | musyawarah_id, tugas, pic_id, tenggat, status                                                                                                                                                  | status: belum / berjalan / selesai                                                                                                         |
| `masukan`           | sesi_id, peserta_id, isi, dibuat_at                                                                                                                                                            | peserta_id kosong berarti tanpa nama                                                                                                       |
| `notifikasi_log`    | penerima, kanal, jenis, isi, status, dikirim_at                                                                                                                                                | Tahap 3                                                                                                                                    |
| `push_subscription` | user_id, endpoint, p256dh, auth                                                                                                                                                                | Tahap 3                                                                                                                                    |
| Tabel Better Auth   | user, session, account, verification                                                                                                                                                           | Dibuat otomatis                                                                                                                            |

Suspend (bagian 3.3): tabel yang sudah punya status memakai statusnya (`peserta.status`, `kartu.aktif`, `pengurus.aktif`, `sesi_pengajian.status = batal`). Tabel `kehadiran`, `lampiran`, `pemateri`, `sodaqoh`, `musyawarah`, `tindak_lanjut`, dan `masukan` mendapat kolom `disuspend_at`, `disuspend_oleh`, `alasan_suspend`. Alasan selalu tersimpan juga di `audit_log`.

Catatan:

- Persetujuan wali untuk peserta remaja **dikelola di luar sistem**, jadi tidak ada tabel wali.
- Izin disimpan sebagai baris `kehadiran` berstatus izin, dicatat sebelum sesi dimulai.

---

## 8. Alur utama

### 8.1 Pendaftaran dan kartu

1. Pengurus menambah peserta atau mengimpor dari Excel.
2. Sistem membuat token acak untuk kartu.
3. Pengurus mencetak kartu dalam PDF, lalu dilaminating dan dibagikan.

### 8.2 Scan kehadiran

1. Petugas membuka halaman scanner dan memilih sesi yang berlangsung.
2. Kamera membaca QR kartu peserta.
3. Token tidak dikenal: tampil "kartu tidak dikenal".
4. Sudah tercatat: tampil "sudah tercatat".
5. Berhasil: kehadiran tersimpan, tampil "Selamat datang, [nama]".

### 8.3 Izin

1. Peserta mengabari pengurus sebelum pengajian dimulai.
2. Pengurus mencatat izin di sistem, langsung berstatus izin.

### 8.4 Tutup sesi

1. Setelah pengajian, pengurus menekan tutup sesi.
2. Peserta sasaran yang belum tercatat hadir atau izin otomatis tercatat alpa.
3. Catatan materi diisi.
4. Daftar perlu dihubungi diperbarui.

### 8.5 Kartu hilang

1. Pengurus menonaktifkan kartu lama.
2. Sistem membuat token baru, kartu dicetak ulang.

---

## 9. Desain

- Gaya: Material Design 3, nuansa hijau seperti tampilan HP Pixel.
- Token warna: seed `#2E6B30`, tersimpan di `src/app/globals.css`.
- Font: Plus Jakarta Sans.
- Komponen: tombol dan input dari `@material/web`, sisanya Tailwind dengan token yang sama.
- Sudut membulat besar, tanpa bayangan, efek hover terangkat dengan pantulan pegas.
- Rencana ke depan: avatar karakter (Rive atau Lottie).
- Mockup: kanvas "Desain Sistem Pengajian Pemuda/i" (6 layar: scanner, halaman peserta, kartu, rekap, sodaqoh, data peserta).

---

## 10. Teknologi

| Lapisan     | Pilihan                                                           |
| ----------- | ----------------------------------------------------------------- |
| Framework   | Next.js 16 (TypeScript)                                           |
| UI          | Tailwind CSS 4, `@material/web`, `lucide-react`                   |
| Database    | PostgreSQL: Docker di laptop, Neon saat online (region Singapura) |
| ORM         | Prisma                                                            |
| Login       | Better Auth                                                       |
| Validasi    | Zod                                                               |
| QR          | `qrcode` (buat), `@yudiel/react-qr-scanner` (pindai)              |
| Cetak kartu | `@react-pdf/renderer`                                             |
| Excel       | `exceljs`                                                         |
| Hosting     | Vercel (region `sin1`)                                            |
| WhatsApp    | Fonnte Lite (tahap 3)                                             |
| Backup      | GitHub Actions                                                    |

Aturan pengembangan lengkap ada di `AI_RULES.md`.

---

## 11. Perkiraan biaya

| Komponen                                  | Biaya                                       |
| ----------------------------------------- | ------------------------------------------- |
| Hosting Vercel dan database Neon          | Gratis (selama dikerjakan sukarela)         |
| WhatsApp (Fonnte Lite, 1.000 pesan/bulan) | ±Rp 25.000 per bulan                        |
| Domain `.my.id`                           | ±Rp 50.000 per tahun                        |
| **Total**                                 | **±Rp 350.000 per tahun**                   |
| Cetak kartu                               | Sekali di awal, ±Rp 1.000–3.000 per peserta |

---

## 12. Tahapan

| Tahap | Isi                                                                                 | Target                           |
| ----- | ----------------------------------------------------------------------------------- | -------------------------------- |
| 1     | Data peserta, kartu, absensi, izin (dicatat pengurus), rekap, akun pengurus, backup | Go-live Selasa, 17 November 2026 |
| 2     | Halaman peserta, login OTP, izin mandiri, jadwal, materi, catatan                   | Setelah tahap 1                  |
| 3     | Pengingat WhatsApp mingguan, push notification, rekap lengkap                       | Setelah tahap 2                  |
| 4     | Sodaqoh, musyawarah, masukan                                                        | Setelah tahap 3                  |

Detail harian ada di file `Timeline-Sistem-Pengajian.xlsx`.

---

## 13. Keputusan yang sudah diambil

| Hal                       | Keputusan                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nama sistem               | SIMUDA (Sistem Informasi Muda/i)                                                                                                                                                                                                                                                                                                                          |
| Izin                      | Tidak perlu persetujuan, diajukan sebelum pengajian                                                                                                                                                                                                                                                                                                       |
| Putra/putri               | Selalu dipisah                                                                                                                                                                                                                                                                                                                                            |
| Kategori                  | Pra-remaja (≤15), remaja (16–18), pra-nikah (≥19), dihitung otomatis dari tanggal lahir, kadang gabung kadang pisah                                                                                                                                                                                                                                       |
| Kepengurusan              | Terpisah Bendlay 2 dan Bendlay 4, pengajian bersama                                                                                                                                                                                                                                                                                                       |
| Pengeluaran sodaqoh       | Wajib dicatat                                                                                                                                                                                                                                                                                                                                             |
| Penanggung jawab          | Ketua Muda/i                                                                                                                                                                                                                                                                                                                                              |
| Petugas scan              | Muda/i yang juga peserta, digilir                                                                                                                                                                                                                                                                                                                         |
| Administrator             | Satu peran khusus yang boleh mengelola seluruh aplikasi (diputuskan 10 Oktober 2026)                                                                                                                                                                                                                                                                      |
| Kartu                     | Kartu biasa: nama, foto, QR                                                                                                                                                                                                                                                                                                                               |
| Persetujuan wali          | Di luar sistem                                                                                                                                                                                                                                                                                                                                            |
| Pengingat WhatsApp        | Sekali seminggu                                                                                                                                                                                                                                                                                                                                           |
| Biodata muda/i            | Untuk Tim PnKB. Hanya pemiliknya sendiri dan Administrator yang bisa melihat dan mengubah. Kipok dan Tim PnKB diisi per kelompok (diputuskan 11 Oktober 2026)                                                                                                                                                                                             |
| Hapus data                | Pengurus hanya bisa suspend (dengan alasan, bisa dipulihkan). Hapus permanen hanya oleh Administrator, untuk data yang sudah di-suspend (diputuskan 10 Oktober 2026)                                                                                                                                                                                      |
| Level pengguna            | Hak akses diatur per level dan bisa dicentang Administrator per fitur dan tindakan. Level Administrator terkunci akses penuh (diputuskan 11 Oktober 2026)                                                                                                                                                                                                 |
| Versi aplikasi            | Ditampilkan "SIMUDA v0.1" di sidebar dan halaman masuk, diambil dari `version` di package.json. Setiap pembaruan yang dirilis, versi dinaikkan: fitur baru → 0.2, 0.3, …; perbaikan kecil → 0.1.1 (diputuskan 22 November 2026)                                                                                                                           |
| Control panel super admin | Area kendali sistem berisi User Management, User Level, Management Permission, Backup (dan Control Error Logs menyusul). Administrator (Super Admin) selalu penuh & terkunci; level lain harus diberi manual (default mati). Hak akses modul (mis. Kepengurusan) diatur Administrator dari sini (diputuskan 17 Desember 2026, diperluas 19 Desember 2026) |
| Portal per level          | Tiga portal: Pengurus, Petugas scan, Peserta. Portal = tampilan/jalur masuk, terpisah dari permission. Portal Petugas scan & Peserta tidak membawa Control panel (diputuskan 19 Desember 2026)                                                                                                                                                            |

---

## 14. Pertanyaan terbuka

- [ ] Siapa saja muda/i yang menjadi petugas scan?
- [ ] Hari apa saja pengajian rutin 3 kali seminggu itu? (mockup memakai Selasa, Kamis, Sabtu sebagai contoh)
- [ ] Pengajian putra dan putri berlangsung di waktu yang sama atau berbeda?
- [ ] Foto di kartu wajib, atau boleh dikosongkan bagi yang keberatan?
- [ ] Siapa yang mengumpulkan data dan foto peserta?
- [ ] Siapa yang menyediakan nomor WhatsApp khusus?
- [ ] Peserta pra-nikah yang sudah menikah: tidak aktif, atau status lain?
- [ ] Siapa yang menyimpan bukti persetujuan wali untuk peserta remaja?
- [ ] Peserta di luar sasaran yang ikut hadir: tetap dicatat hadir?
- [ ] Hak akses pada bagian 3.2 sudah sesuai? (perlu dikonfirmasi ke Ketua Muda/i)
- [ ] Data Bapak & Ibu dan Caberawit: kolom apa saja yang dicatat? Ikut absensi pengajian atau hanya data? (menu sudah disiapkan, 22 November 2026)
- [x] Kalau peserta atau walinya meminta datanya dihapus: Administrator men-suspend lalu menghapus permanen (bagian 3.4).
