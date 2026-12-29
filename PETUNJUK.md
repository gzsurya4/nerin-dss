# Petunjuk Penggunaan: Absensi Siswa SMAN 1 Ciwaringin (Firebase + Blogger)

Aplikasi berupa **satu file** (`absensi-sman1-ciwaringin.html`) dengan database **Firebase Firestore**. Tidak ada server sendiri dan tidak memakai Google Sheets lagi.

## 1. Buat project Firebase

1. Buka https://console.firebase.google.com lalu **Add project** (nama bebas, misalnya `absensi-sman1-ciwaringin`). Google Analytics boleh dimatikan.
2. **Build > Firestore Database > Create database**. Pilih lokasi `asia-southeast2 (Jakarta)` dan mode **Production**.
3. **Build > Authentication > Get started**, lalu di tab **Sign-in method** aktifkan dua metode:
   - **Email/Password** (untuk admin)
   - **Anonymous** (untuk sesi siswa dan wali kelas)
4. Di tab **Users**, klik **Add user**, isi email dan password admin (misalnya `admin@sman1ciwaringin.sch.id`). **Salin User UID** akun tersebut.
5. Kembali ke **Firestore Database > Start collection**:
   - Collection ID: `admins`
   - Document ID: **UID admin tadi**
   - Field: `nama` (string) = `Administrator`
   
   Tanpa dokumen ini, login admin akan ditolak (akun Auth saja tidak cukup).
6. **Authentication > Settings > Authorized domains**: tambahkan domain tempat aplikasi berjalan (misalnya `namablog.blogspot.com`, domain kustom Anda, atau `*.vercel.app` jika memakai Vercel).
7. **Firestore Database > Rules**: hapus isi lama, tempel seluruh isi file `firestore.rules`, lalu klik **Publish**.

## 2. Ambil konfigurasi Firebase

**Project settings (ikon roda gigi) > General > Your apps > ikon Web `</>`**. Daftarkan aplikasi web, lalu salin objek `firebaseConfig`.

Buka file `absensi-sman1-ciwaringin.html`, cari bagian paling atas `<script type="module">`, lalu ubah dua hal:

```javascript
const IS_PREVIEW = false;   // WAJIB false saat dipakai sungguhan
const firebaseConfig = { /* tempel config dari Firebase di sini */ };
```

Setelah `IS_PREVIEW = false`, semua data contoh, banner "Mode Preview", dan akun demo hilang total. Aplikasi hanya membaca dan menulis ke Firestore (tidak memakai localStorage).

## 3. Pasang di Blogger

**Pakai file `absensi-sman1-ciwaringin.blogger.html`** (versi satu baris). Blogger menyisipkan `<br />` di setiap baris baru pada isi laman/postingan, sehingga file biasa yang berbaris-baris bisa merusak JavaScript dan layar hanya menampilkan loading tanpa akhir. Versi `.blogger.html` tidak punya baris baru, jadi aman.

Di versi ini, konfigurasi tetap bisa diedit: cari teks `const IS_PREVIEW=true` lalu ubah menjadi `false`, dan cari `const firebaseConfig={` lalu isi nilainya (semuanya masih dalam satu baris).

1. Blogger > **Laman (Pages) > Laman baru** (postingan juga bisa).
2. Klik ikon pena (kiri atas editor) dan ubah ke **Tampilan HTML**.
3. Hapus isi bawaan, tempel **seluruh isi** file `.blogger.html`, lalu **Publikasikan**. Jangan berpindah ke tampilan **Compose** setelah menempel, karena itu bisa mengubah kodenya.
4. Buka alamat laman tersebut dengan **HTTPS**, langsung di peramban (bukan di dalam iframe atau widget).

Jika aplikasi gagal dimuat, kotak merah akan muncul di layar loading dengan pesan galatnya. Setelah 15 detik masih memuat, muncul pesan agar memeriksa koneksi dan `firebaseConfig`.

Catatan:
- Kamera dan GPS hanya berfungsi di HTTPS dan halaman utama (top-level). Karena itu pakai **Laman**, bukan widget HTML/JS di sidebar.
- Aplikasi menutupi tampilan template Blogger secara penuh, jadi template tidak perlu diedit.
- Alternatif tanpa Blogger: unggah file yang sama sebagai `index.html` ke GitHub Pages atau Vercel.

## 4. Pengaturan awal oleh admin (urutan penting)

Masuk lewat tab **Admin** dengan email dan password dari langkah 1, lalu buka menu **Pengaturan**:

0. **Mode Absen** (tab pertama): pilih **Absen di Sekolah (KBM)** atau **Absen di Rumah (PJJ)**. Saat PJJ aktif, validasi lokasi dimatikan dan siswa cukup selfie wajah dari rumah. Dashboard siswa menampilkan mode yang sedang aktif. Perubahan berlaku seketika.
1. **Jadwal**: atur jam buka/tutup absen masuk dan pulang, hari sekolah, tanggal libur, dan password awal akun baru. Klik **Simpan**.
2. **Lokasi Sekolah**: berdirilah di sekolah, klik **Gunakan lokasi saya sekarang**, atur radius (disarankan 150 m) dan akurasi GPS maksimal (disarankan 100 m), lalu **Simpan**.
3. **Tampilan**: ubah judul dan subjudul halaman login, nama dan subjudul di sidebar, serta unggah logo. Logo SMAN 1 Ciwaringin sudah terpasang sebagai bawaan.

> **Penting:** siswa **tidak bisa absen** sebelum admin menyimpan Jadwal & Lokasi minimal satu kali. Aturan keamanan membaca dokumen ini sebagai dasar validasi.

Lalu isi data master:
- **Kelas**: buat kelas dan tetapkan wali kelas.
- **Pengguna**: tambah wali kelas dan siswa, atau **Impor** banyak siswa sekaligus dengan format satu baris per siswa: `NIS, Nama, Kelas, NoHP`.
- Username memakai huruf kecil, angka, dan tanda strip (3-30 karakter). Password awal sesuai pengaturan, dan siswa dapat menggantinya di menu **Profil**.

## 5. Fitur yang diminta

| Permintaan | Cara kerjanya |
|---|---|
| Validasi lokasi sekolah | GPS akurasi tinggi, jarak dihitung live di layar absen. Tombol ambil foto terkunci bila di luar radius atau akurasi buruk. Security Rules menolak ulang koordinat di luar radius. |
| Waktu terkunci | Waktu absen = `serverTimestamp` Firestore dan wajib sama dengan `request.time`. Layar dan watermark foto memakai jam server. Mengubah jam HP tidak berpengaruh. |
| Verifikasi izin oleh admin | Menu **Izin** di admin menampilkan pengajuan semua kelas (filter kelas dan status). Wali kelas tetap hanya untuk kelasnya. |
| Pengaturan lokasi, judul login, logo, nama sidebar | Menu **Pengaturan** (admin), 3 tab: Jadwal, Lokasi Sekolah, Tampilan. |
| Mode absen Sekolah / PJJ | Pengaturan > **Mode Absen**. Mode PJJ mematikan cek lokasi (aplikasi dan Security Rules). Banner mode tampil di beranda siswa, wali kelas, dan admin. |
| Aturan Alpha | Siswa yang tidak absen masuk sampai batas tutup absen masuk otomatis berstatus **Alpha** (dihitung otomatis, tanpa penjadwalan) dan **tidak bisa absen pulang**. Koreksi tetap bisa dilakukan wali kelas atau admin. |
| Laporan harian tidak hadir | Dashboard admin > **Laporan & PDF**, atau menu Laporan > tab **Tidak Hadir Harian** (Alpha, Izin, Sakit). Tombol **Cetak PDF** dan CSV. Wali kelas: tombol Cetak PDF di halaman Kehadiran. |
| PDF kehadiran per kelas | Menu Laporan > tab **Rekap Per Kelas**: pilih periode dan kelas, klik **Cetak PDF** (satu halaman per kelas + tanda tangan wali kelas). Wali kelas: Rekap Bulanan > Cetak PDF. Pada dialog cetak pilih **Simpan sebagai PDF**. |
| Kalender siswa | Beranda siswa: hijau = hadir/terlambat, kuning = sakit/izin, merah = alpha, netral = lainnya. Ketuk tanggal untuk detail; bisa mundur 6 bulan. |
| Kata motivasi | Muncul di kartu atas beranda siswa dan berganti setiap kali siswa membuka beranda. |
| Foto profil | Menu **Profil** (semua peran). Foto dikompres otomatis (JPEG kecil) dan tampil di header dan beranda. |

## 6. Uji coba sebelum dipakai massal

1. Login admin, simpan Jadwal dan Lokasi.
2. Buat 1 kelas dan 1 siswa uji. Login sebagai siswa di HP.
3. Absen dari dalam sekolah, harus berhasil. Absen dari luar radius, harus ditolak.
4. Ubah jam HP ke waktu lain, lalu absen. Jam yang tercatat tetap jam server.
5. Ajukan izin sebagai siswa, lalu setujui dari akun admin.
6. Di Firebase Console > Firestore > **Rules > Rules Playground**, jalankan simulasi untuk memastikan aturan sesuai.

## 6c. Update Tahap 1: Integrasi Guru (5 Des)

1. **Publish ulang `firestore.rules`** (ada koleksi baru: `mapel`, `pengampu`, `absensiKelas`; peran `guru`).
2. Unggah `index.html` ke GitHub lalu Vercel (satu file saja, tanpa versi Blogger).
3. Urutan pengisian admin: **Data Kelas > Data Guru > Mata Pelajaran (daftar, lalu Distribusi & Pengampu) > Data Wali Kelas**.
4. Satu akun guru bisa merangkap: wali kelas (diatur di Data Kelas/Data Wali Kelas), guru mapel (Distribusi), dan BK (centang BK di Data Guru). Akun lama berperan Wali Kelas otomatis menjadi guru.
5. Guru mengisi **Absensi Kelas** per pertemuan; status awal diambil dari absen gerbang siswa. Admin melihat siswa yang hadir di gerbang tetapi Alpha di kelas pada Laporan > Tidak Hadir Harian.
6. Menu bertanda *Segera* (Nilai & Leger, Jurnal, Bimbingan Wali, Kedisiplinan) hadir di Tahap 2 dan 3.

## 6b. Setelah memperbarui aplikasi (revisi 12 Nov)

1. **Publish ulang `firestore.rules`** (Firestore > Rules > Publish). Aturan baru mengenali mode PJJ dan menolak absen pulang tanpa absen masuk.
2. Tempel ulang file `.blogger.html` yang baru ke laman Blogger (atau unggah ulang `index.html` ke Vercel), lalu pertahankan `IS_PREVIEW=false` dan `firebaseConfig`.
3. Buka Pengaturan > Mode Absen dan simpan sekali agar field `modeAbsen` tersimpan.
4. Catatan: PDF dibuat lewat dialog cetak peramban (tanpa library tambahan). Dokumen absensi lama yang hanya berisi absen pulang (hasil uji coba) tetap terbaca.

## 7. Batasan yang perlu diketahui

- **Security Rules belum diuji di emulator** pada saat pembuatan (emulator tidak dapat diunduh di lingkungan pembuatan). Rules ditulis dan ditinjau manual, jadi lakukan uji pada langkah 6 sebelum dipakai resmi. Bila ada penolakan yang tidak wajar, tanyakan kembali dengan menyertakan pesan galat dari Rules Playground.
- **GPS palsu**: aplikasi web tidak bisa memblokir 100% aplikasi mock location. Sebagai mitigasi, absen yang mencurigakan (akurasi tidak wajar, koordinat bulat) ditandai di laporan, dan server tetap menolak koordinat di luar radius.
- **Password**: tanpa backend, pencocokan password terjadi lewat bukti hash (PBKDF2) yang diperiksa Security Rules. Salt dapat dibaca per akun, tetapi hash tidak pernah bisa dibaca. Tidak ada pembatasan percobaan login di sisi server, jadi gunakan password awal yang kuat dan minta siswa menggantinya.
- **Data lama dari Google Sheets** (riwayat absensi dan foto di Drive) **tidak ikut dimigrasikan**. Daftar siswa dapat diimpor ulang lewat menu Impor (CSV: NIS, Nama, Kelas, NoHP). Simpan Spreadsheet lama sebagai arsip.
- **Kuota gratis (Spark)**: 20.000 penulisan dan 50.000 pembacaan per hari. Satu siswa memakai kira-kira 8-10 penulisan per hari, jadi cukup untuk sekitar 2.000 siswa. Foto disimpan base64 di Firestore (tanpa Firebase Storage).
- **Deteksi wajah** memakai library face-api dari CDN (atau `FaceDetector` bawaan peramban bila tersedia). Siswa perlu koneksi internet saat absen.

## 8. Menjalankan lokal / deploy ke GitHub dan Vercel

Karena satu file, cukup simpan sebagai `index.html`:
- **GitHub Pages**: commit `index.html`, lalu Settings > Pages > Deploy from branch.
- **Vercel**: impor repo, tanpa build command, output directory root.

Jangan lupa menambahkan domain hasil deploy ke **Authorized domains** (langkah 1.6).

---

## 6d. Update Tahap 3: Kedisiplinan (6 Des)

**File yang diganti:** `index.html` dan `firestore.rules` (publikasikan ulang rules di Firebase Console).

### Fitur
- **Butir & Poin** (admin): 110 butir dari Tata Tertib 2022 (kelompok A-M) + kelompok N (usulan). Pada pertama kali, buka *Laporan Pelanggaran > Butir & Poin > Muat butir bawaan*.
- **Catat pelanggaran**: guru, wali kelas, BK, dan admin memilih kelas, siswa (boleh banyak sekaligus), butir, tanggal. Langsung berstatus *Valid*.
- **Pengurus OSIS**: admin mencentang "Pengurus OSIS" pada Data Siswa > Edit. Siswa OSIS melapor lewat menu *Kedisiplinan* memakai NIS; laporan berstatus *Menunggu* dan baru menambah poin setelah disetujui admin / BK / wali kelas siswa itu.
- **Poin Siswa & tahap sanksi**: total poin hanya dari catatan Valid. Tabel tahap dapat diubah admin (tab *Tahap Sanksi*).
- **Dari Absen**: keterlambatan di absen selfie diubah menjadi butir I01/I02/I03 (selisih dari jam masuk: s.d. 15 menit, 16-30 menit, >30 menit) dengan satu klik; data yang sudah dicatat tidak muncul lagi.
- **Surat panggilan orang tua (ke-1 s.d. ke-3) dan surat pernyataan bermaterai**: dibuat dari daftar "perlu dibuatkan surat" atau dari detail siswa; admin, BK, dan wali kelas siswa terkait dapat membuat. Cetak lewat dialog cetak peramban (Simpan sebagai PDF).
- **Kop surat**: *Pengaturan > Tampilan* (baris atas kop, alamat, kota, kepala sekolah + NIP, waka kesiswaan). Isi alamat sekolah agar kop lengkap.
- Siswa melihat poin dan tahapnya di menu *Kedisiplinan*, dan ringkasannya muncul di Beranda bila ada pelanggaran.

### Perbaikan pada draf tata tertib (mohon dikonfirmasi sekolah)
1. Rentang akumulasi poin "500 - 600" tumpang tindih dengan "401 - 500": dipakai **501 - 600**.
2. "> 1000" tidak mencakup tepat 1000 padahal butir kategori sangat berat bernilai 1000: dipakai **>= 1000**. Poin 1-99 dianggap belum bersanksi.
3. Kategori Kehadiran: penomoran loncat (1, 6, 8, 9...) dan tertulis "sebelum 06.45-07.00": dirapikan menjadi I01-I07 dan dibaca "sesudah 06.45 s.d. 07.00".
4. Butir kategori Kerapihan (H) memuat butir yang bukan kerapihan (fasilitas, tas, buku, tugas, upacara, yasinan, sholat): dipisah ke kelompok HB.
5. Seragam perempuan: "dimasukkan ke dalam celana" diganti "ke dalam rok"; "model rambut yang senonoh" dibaca "tidak senonoh".
6. Poin tampak janggal (ditandai **PERLU DICEK**): *membawa rokok & miras = 500* tetapi *merokok = 300*; *hamil / hubungan seksual = 1000* (rumusan "hamil dan melakukan..." ambigu).
7. Butir Larangan (Bab VIII) yang tidak punya poin di tabel (bullying, menganiaya, geng, petasan, ITE, speaker, dll.) dimasukkan ke kelompok N dengan **poin usulan**; sekolah perlu menetapkan atau menonaktifkannya.

### Catatan keamanan
Aturan baru untuk `pelanggaranJenis`, `pelanggaran`, `surat`, `settings/disiplin`, dan akses baca satu dokumen siswa oleh OSIS sudah ada di `firestore.rules`, tetapi **belum diuji di emulator**. Setelah publish, uji di tab *Rules Playground* (mis. siswa non-OSIS membuat dokumen `pelanggaran` harus ditolak).

---

## 6e. Update Tahap 2 + Login 3 tab + Nerin Smartschool (7 Des)

**File yang diganti:** `index.html` dan `firestore.rules` (publish ulang rules).

- **Nama aplikasi:** sekarang *Nerin Smartschool* (judul, login, sidebar, ikon PWA). Jika Anda pernah menyimpan *Pengaturan > Tampilan*, nama lama "Absensi Siswa" otomatis diganti; nama lain yang Anda ketik sendiri tidak diubah.
- **Login terpisah:** tab **Siswa** (NIS), **Guru** (username guru), **Admin** (email). Akun yang masuk lewat tab yang salah ditolak dengan petunjuk tab yang benar.
- **Jurnal Mengajar:** terhubung ke Absensi Kelas. Pertemuan muncul setelah absensi kelas diisi, lalu guru melengkapi materi, kegiatan, kendala, dan tindak lanjut. Admin melihat semua guru. Ada CSV dan PDF.
- **Nilai & Leger:** guru pengampu mengatur komponen dan bobot (total 100%) serta KKM/KKTP per kelas-mapel, lalu mengisi nilai. Nilai akhir = rata-rata tertimbang komponen yang sudah terisi. **Leger Kelas** (wali kelas dan admin) menampilkan nilai akhir semua mapel, jumlah, rata-rata, ranking, dengan PDF landscape.
- **Bimbingan Wali:** wali kelas mencatat pembinaan per siswa (bidang, catatan, tindak lanjut). Kehadiran bulan ini dan poin pelanggaran tampil otomatis. Admin dan BK dapat membaca.
- Siswa belum bisa melihat nilai sendiri (belum diminta).
- Rules baru: `nilai`, `bimbingan`, serta kolom jurnal pada `absensiKelas`. **Belum diuji di emulator**, uji di Rules Playground setelah publish.

---

## 6f. Tema baru (7 Des)
Tampilan diganti mengikuti referensi: hijau sage + aksen oranye, sidebar gelap membulat (desktop), bilah bawah gelap (ponsel), kartu putih lembut. Hanya CSS, fungsi tidak berubah. Mode gelap ikut disesuaikan.


## 6g. Revisi 8 Des
**Siswa**
- Beranda: kalender kini widget. Di layar lebar (≥1000px) tampil kecil di kolom kanan (menempel saat scroll); di ponsel tetap di bawah.
- Menu "Izin" menjadi **Izin/Sakit**. Surat wajib dilampirkan untuk keduanya (Sakit = surat keterangan dokter). Aturan Firestore menolak pengajuan tanpa `adaLampiran == true`.

**Guru**
- Beranda guru tidak lagi menampilkan status "Sistem absen aktif" (hanya akun siswa).
- Absensi Kelas: "Jam ke-" berupa dropdown jam ke-1 s.d. ke-10.
- Nilai & Leger: komponen **Kehadiran Kelas** wajib ada, nilainya otomatis (persen status H dari Absensi Kelas untuk kelas dan mapel itu). Guru hanya bisa mengubah bobotnya; komponen lain bebas. Bobot bawaan: Tugas 15, UH 25, PTS 20, PAS 30, Kehadiran 10. Dokumen nilai lama otomatis disisipi Kehadiran 10% (bobot lain diskalakan); tekan **Simpan pengaturan** untuk menetapkannya.
- Catat Pelanggaran: tombol **Cetak formulir PDF** (untuk laporan manual, dengan tanda tangan pelapor, wali kelas/BK, kesiswaan) dan **Cetak PDF** di tab Riwayat Saya.

**Guru BK**
- Menu **Laporan Pelanggaran** berisi tab lengkap seperti admin: Rekap, Poin Siswa, Catat, Dari Absen, Butir & Poin, Tahap Sanksi.

**Aturan Firestore (publikasikan ulang!)**: `pelanggaranJenis` dan `settings/disiplin` boleh ditulis admin atau BK; izin wajib `adaLampiran`. Aturan ini belum diuji di emulator, uji dulu di Rules Playground.


## 6h. Jadwal Mengajar (8 Des)
- **Format**: kolom = hari (Senin-Sabtu), baris = jam ke-1 s.d. 10 beserta pukulnya. Pelajaran 2 jam berurutan tampil sebagai satu kotak. Cetak PDF memakai format yang sama.
- **Guru mengatur sendiri**: menu *Jadwal Mengajar*. Ketuk kotak kosong untuk menambah (hari dan jam terisi otomatis), ketuk kotak jadwal untuk menghapus. Hanya untuk kelas & mapel yang ia ampu (distribusi dari admin). Kartu *Jadwal hari ini* di Beranda punya tombol langsung ke Absensi Kelas.
- **Admin**: menu *Administrasi Kelas > Jadwal Mengajar*, pilih guru lalu atur jadwalnya (guru juga bisa diatur admin). Tombol **Atur pukul** mengubah pukul tiap jam pelajaran untuk semua guru (bawaan 07:00, 45 menit per jam).
- Sistem menolak bentrok: kelas yang sama, atau guru yang sama, pada jam bersinggungan.
- Jadwal mengikuti distribusi pengampu; bila distribusi atau kelas dihapus, jadwalnya ikut terhapus.
- **Firestore**: koleksi baru `jadwalMengajar` (admin bebas; guru hanya untuk mapel yang ia ampu) dan dokumen `settings/jamPelajaran` (tulis: admin). **Publikasikan ulang firestore.rules**; belum diuji emulator, uji di Rules Playground.


## 6i. Revisi 9 Des
**Catat Pelanggaran**: kolom *Jenis pelanggaran* kini bisa dicari. Ketik beberapa kata (kode, uraian, atau nama kelompok, mis. "rokok", "tidak dasi"), daftar saran langsung muncul; pilih dengan klik atau Enter.

**Jadwal Mengajar (admin)** - tombol **Atur jadwal umum**:
- **Hari KBM**: bawaan Senin sampai Kamis, admin bebas mengubah. Guru tidak dapat menambah jadwal pada hari yang tidak aktif. Hari yang sudah punya jadwal tetap tampil.
- **Pukul jam pelajaran** (bawaan 07:00, 45 menit per jam).
- **Kegiatan tambahan** untuk semua guru: upacara bendera, istirahat, literasi pagi, atau kegiatan lain. Tiap kegiatan punya pukul, posisi (sebelum jam ke-1 atau setelah jam ke-N), dan hari berlaku (kosong = semua hari KBM). Sesuaikan pukul jam pelajaran agar tidak tumpang tindih dengan kegiatan.
- **PDF berwarna**: header hijau, warna berbeda per mata pelajaran, dan warna khusus untuk upacara, istirahat, serta literasi.

**Pengaturan > Aktivasi Absen** (admin):
- Saklar **absen pagi (masuk)** dan **absen pulang**. Absen pulang tidak dapat aktif tanpa absen masuk.
- Bila absen pagi dimatikan (otomatis pulang ikut mati): absen mandiri GPS dan selfie nonaktif dan tidak masuk rekap harian. Halaman absen siswa menampilkan pemberitahuan. Sumber kehadiran menjadi **Absensi Kelas manual** oleh guru mapel: status awal semua Hadir, dan rekap harian admin serta wali kelas dihitung dari absensi itu (Hadir bila hadir di minimal satu pertemuan; lalu Sakit, Izin, Alpha). Izin yang disetujui tetap berlaku. Daftar "bolos" (hadir di gerbang, alpha di kelas) disembunyikan.
- Bila hanya absen pulang yang dimatikan: siswa cukup absen masuk.
- Catatan: pada mode manual, beranda siswa tidak menampilkan kalender dan rekap kehadiran (siswa tidak punya izin membaca Absensi Kelas). 
- **Firestore**: `settings/jadwal` menyimpan `aktifMasuk` / `aktifPulang`, dan aturan absensi menolak absen masuk atau pulang bila dinonaktifkan. `settings/jamPelajaran` kini berisi `jam`, `hari`, `tambahan`. **Publikasikan ulang firestore.rules** dan uji di Rules Playground (belum diuji emulator).


## 6j. Menu Modul Ajar (AI, Gemini)
Menu sendiri di sidebar guru, terpisah dari Administrasi Kelas:
- **Generator Modul Ajar**: modul ajar lengkap (informasi umum dan tujuan, kegiatan per pertemuan, asesmen dan rubrik, lampiran LKPD/remedial/refleksi). Pendekatan: Kurikulum Merdeka atau Pembelajaran Mendalam.
- **ATP**: Alur Tujuan Pembelajaran per mapel dan fase (tabel elemen, CP, tujuan, materi, alokasi JP, dimensi profil, asesmen).
- **Prota**: Program Tahunan per semester. Daftar tujuan dari ATP bisa ditempel agar urutannya dipakai. Jumlah JP semester diminta tepat sesuai JP per pekan x pekan efektif.
- **Promes**: Program Semester berupa matriks pekan. Materi dan JP disebar otomatis ke pekan efektif oleh aplikasi (bukan oleh AI), dengan pekan tidak efektif ditandai X. Daftar materi dapat diambil dari **Prota tersimpan** (tombol "Ambil dari Prota tersimpan") atau dibuat AI bila kosong. Aplikasi memberi peringatan bila total JP melebihi atau kurang dari JP yang tersedia.
- **Bank Soal**: kisi-kisi, soal pilihan ganda (4 atau 5 opsi) dengan kunci dan pembahasan singkat, serta soal uraian dengan pedoman penskoran. Pilih jumlah soal, level kognitif (campuran, dominan HOTS, dasar), dan jenis asesmen. Soal tersimpan di tab **Bank Soal** dan bisa dicari.

Setiap menu punya tab Buat dan Tersimpan. Hasil berupa teks Markdown yang bisa disunting dengan pratinjau, disimpan, dicetak PDF (ATP, Prota, Promes otomatis landscape, dengan kolom tanda tangan kepala sekolah dan guru), atau diunduh sebagai Word (.doc).

### Cara kerja dan keamanan
Kunci API Gemini **tidak boleh** ada di HTML. Karena itu ada fungsi server kecil `api/modul.js` yang berjalan di Vercel dan menyimpan kunci di *Environment Variables*. Fungsi ini:
1. memverifikasi token login Firebase guru,
2. membaca sesi dan akun lewat Firestore memakai token guru (aturan Firestore tetap berlaku) dan hanya mengizinkan akun guru aktif,
3. membatasi permintaan per guru per hari (bawaan 40 panggilan; satu modul memakai 4 panggilan, ATP/Prota/Promes 1, satu paket soal 2; dijaga juga oleh aturan Firestore `modulKuota`),
4. menyusun prompt di server dari isian terstruktur, jadi tidak bisa dipakai sebagai AI bebas.

### Pemasangan (sekali saja)
1. Salin `api/modul.js` dan `vercel.json` ke **akar repositori GitHub** (sejajar dengan `index.html`). Bila sudah punya `vercel.json`, tambahkan bagian `functions` saja.
2. Buat kunci API Gemini di Google AI Studio (aistudio.google.com/apikey).
3. Di Vercel: *Project > Settings > Environment Variables*, tambahkan:
   - `GEMINI_API_KEY` = kunci dari langkah 2
   - `FIREBASE_API_KEY` = `apiKey` pada `firebaseConfig`
   - `FIREBASE_PROJECT_ID` = `projectId` pada `firebaseConfig`
   - opsional: `GEMINI_MODEL` (bawaan `gemini-3.8-flash` dengan cadangan otomatis ke `gemini-3.6-flash` lalu `gemini-3.5-flash-lite`; `gemini-2.5-flash` sudah dihentikan Google; isi bila ingin memaksa satu model), `MODUL_LIMIT_HARIAN` (1-40), `ALLOW_ORIGIN` (domain Anda).
4. Publikasikan ulang `firestore.rules` (koleksi `modulAjar` dan `modulKuota`), lalu deploy ulang di Vercel agar variabel berlaku.
5. Bila aplikasi diakses dari domain lain (mis. Blogger), ubah `MODUL_API_URL` di bagian atas skrip `index.html` menjadi `https://NAMA-PROYEK.vercel.app/api/modul`, dan isi `ALLOW_ORIGIN` dengan domain tersebut.

### Catatan
- Isian hanya berisi data pelajaran. Jangan menulis nama atau data pribadi siswa pada kolom catatan.
- Hasil AI adalah draf. Guru wajib memeriksa kesesuaian Capaian Pembelajaran, ketepatan materi, angka JP, dan soal (termasuk kunci jawaban). Istilah kurikulum ada di `susunPrompt` pada `api/modul.js` dan mudah disesuaikan.
- Biaya dan batas gratis Gemini ditentukan Google dan dapat berubah; cek di Google AI Studio.
- Di mode preview, menu ini hanya menampilkan contoh teks (bukan AI) karena tidak ada server. Matriks Promes tetap dihitung asli.
- Aturan Firestore belum diuji emulator; uji di Rules Playground.

## 6k. Menu KKTP (Modul Ajar) dan Pengaturan KKTP & Predikat

**Admin: Pengaturan > KKTP & Predikat.** Isi KKTP, target predikat, dan rentang Predikat B untuk kelas X, XI, XII per semester (Gasal/Genap). Nilai awal diambil dari tabel sekolah tahun pelajaran 2026/2027. Predikat lain dihitung otomatis: D di bawah KKTP, C dari KKTP sampai satu angka di bawah batas bawah B, A di atas batas atas B sampai 100. Berlaku untuk semua mata pelajaran (belum ada pengaturan per mapel).

Catatan data sumber: pada PDF, batas bawah B kelas XII Gasal tertulis 86 di keterangan, tetapi 87 di tabel utama. Aplikasi memakai 87. Genap XII memakai 87 - 96 sesuai tabel. Sesuaikan bila keliru.

**Guru: Modul Ajar > KKTP** punya 3 tab:
- Rentang Nilai: tabel resmi sekolah, dapat dicetak PDF berwarna (format landscape seperti dokumen sumber).
- Buat KKTP: AI menyusun KKTP per tujuan pembelajaran dengan 4 level (Belum Tuntas, Cukup, Baik, Amat Baik). Rentang angka diambil dari pengaturan admin sesuai kelas dan semester. Guru bisa menempelkan daftar TP dari ATP.
- KKTP Saya: daftar KKTP tersimpan.

**Nilai & Leger:** dokumen nilai yang belum pernah disimpan memakai KKTP sekolah (sesuai tingkat kelas dan semester berjalan) sebagai KKTP awal. Di Bobot & KKTP ada tombol "Pakai KKTP sekolah". Kolom status di Input Nilai kini menampilkan predikat (A/B/C/D).

**Pemasangan:** ganti `api/modul.js` (jenis `kktp` ditambahkan) dan publikasikan ulang `firestore.rules` (koleksi `settings/kktp`, jenis dokumen `kktp`). Belum diuji di emulator Firestore.

## 6l. Menu lanjutan Modul Ajar

Menu baru di sidebar guru (Modul Ajar): Kalender Pendidikan, Bahan Ajar, LKPD, Rubrik Penilaian, Perangkat Ajar. Bagian baru "Evaluasi Belajar": Analisis Nilai dan Analisis Butir Soal. Admin mendapat menu Kalender Pendidikan di Administrasi Kelas.

- **Kalender Pendidikan:** admin mengisi tanggal mulai dan selesai tiap semester, lalu menambah libur, ujian, dan kegiatan. Aplikasi menghitung pekan efektif dari hari KBM di Jadwal Mengajar. Satu pekan tidak efektif bila semua hari KBM-nya libur, ujian, atau kegiatan. Tanggal semester bawaan (13 Juli 2026 dan 4 Januari 2027) hanya perkiraan, sesuaikan dengan kalender resmi. Di form ATP, Prota, dan Promes ada tombol "Ambil pekan dari Kalender Pendidikan".
- **Bahan Ajar, LKPD, Rubrik:** dibuat AI lewat `api/modul.js` (jenis `bahan`, `lkpd`, `rubrik`). Rubrik menyertakan konversi nilai ke predikat sesuai KKTP sekolah.
- **Analisis Nilai:** membaca data Nilai & Leger. Menampilkan rata-rata, ketuntasan, sebaran predikat, rata-rata per komponen, serta daftar remedial (di bawah KKTP) dan pengayaan (predikat A) yang dapat dicetak.
- **Analisis Butir Soal:** guru memasukkan kunci dan jawaban siswa. Dihitung tingkat kesukaran, daya beda (27% atas dan bawah bila peserta 30 ke atas, selain itu separuh), fungsi pengecoh, dan KR-20. Data tidak disimpan.
- **Perangkat Ajar:** menggabungkan dokumen tersimpan per mapel dan tingkat menjadi satu berkas (sampul, daftar isi, isi), cetak PDF atau Word.

**Pemasangan:** ganti `api/modul.js`, publikasikan ulang `firestore.rules` (koleksi `settings/kalender`, jenis dokumen baru), lalu deploy. Belum diuji di emulator Firestore.

## 6m. Tampilan, Kop Surat, dan Tanda Tangan Laporan

**Sidebar dropdown.** Menu dikelompokkan per bagian (Absensi Siswa, Administrasi Kelas, Modul Ajar, dan seterusnya). Klik judul kelompok untuk membuka atau menutup. Kelompok yang berisi halaman aktif terbuka otomatis, dan pilihan terakhir diingat di browser.

**Header dan latar.** Header kini berlatar solid sehingga tidak menimpa konten saat scroll. Panel konten mengikuti tinggi isi halaman, jadi tidak ada lagi konten yang keluar ke latar hijau.

**Kop surat baru** (Pengaturan > Tampilan):
- Format: logo kiri, empat baris tengah (Pemerintah Provinsi, Dinas, Cabang Dinas, nama sekolah besar), baris akreditasi dan NSS, website dan e-mail, alamat, lalu garis pemisah, dengan logo sekolah di kanan.
- Kolom baru: Nama sekolah di kop, Akreditasi/NSS, Website & e-mail, dan **Logo kiri kop**.
- **Logo Provinsi Jawa Barat tidak disertakan di aplikasi.** Unggah sendiri di kolom Logo kiri kop; kalau kosong, sisi kiri dibiarkan kosong.
- Isi kop bawaan sudah memakai data SMAN 1 Ciwaringin dari contoh Anda. Pengaturan lama otomatis dimigrasi untuk baris kop dan alamat saja, jadi periksa kembali semua kolom setelah deploy.

**Tanda tangan di setiap PDF.** Semua cetakan laporan diakhiri blok "Mengetahui, Kepala sekolah" di kiri dan nama kota, tanggal, jabatan pencetak (Administrator, Wali Kelas, atau Guru Mata Pelajaran), serta namanya di kanan. Nama dan NIP kepala sekolah diisi di Pengaturan > Tampilan. Pengecualian: Formulir Laporan Pelanggaran yang memiliki kolom tanda tangan sendiri, dan surat resmi yang memakai tanda tangan bawaannya.

Tidak ada perubahan pada `firestore.rules` maupun `api/modul.js`.

## 6n. Capaian Pembelajaran (CP)

Menu baru **Capaian Pembelajaran** ada di bagian Modul Ajar, tepat di atas Generator Modul Ajar. Admin juga punya menu ini di Administrasi Kelas.

- **Isi bawaan:** 17 mata pelajaran dari dokumen Anda (umum, ilmu alam dan sosial, serta pilihan), masing-masing dengan lingkup Fase E (kelas X) dan Fase F (kelas XI dan XII). Dokumen itu berupa ringkasan lingkup, bukan redaksi resmi per elemen, dan halaman memberi catatan itu. Redaksi resmi tetap dirujuk dari Keputusan Kepala BSKAP No. 046/H/KR/2025.
- **Untuk guru:** cari mapel, tandai "Hanya mapel saya", salin teks, atau klik **Pakai di...** untuk membuka Generator Modul, ATP, KKTP, Prota, Bahan Ajar, LKPD, atau Bank Soal dengan mapel, fase, dan kolom CP sudah terisi.
- **Tombol "Isi dari Capaian Pembelajaran"** muncul di setiap formulir yang punya kolom CP. Tombol mengisi kolom dari mapel dan fase yang dipilih. Teks itu ikut dikirim ke AI sebagai dasar penyusunan. Matematika Tingkat Lanjut Fase E memakai teks Matematika umum, sesuai catatan dokumen.
- **Admin** dapat mengubah teks lewat tombol **Ubah**, atau mengembalikannya ke bawaan. Perubahan tersimpan di `settings/cp` dan berlaku untuk semua guru.

**Pemasangan:** ganti `index.html`, lalu publikasikan ulang `firestore.rules` (aturan baru `settings/cp`: baca untuk admin dan sesi login, tulis hanya admin). Uji dulu di Rules Playground. `api/modul.js` tidak berubah.


## 6o. Simpan Draft di Generator Modul Ajar

Tab baru **Draft** ada di semua generator (Modul, ATP, KKTP, Prota, Bahan Ajar, LKPD, Bank Soal), di antara tab Buat dan tab Saya.

- Tombol **Simpan draft** di samping tombol buat menyimpan seluruh isian formulir, tanpa memanggil AI. Mapel dan kelas wajib diisi agar draft mudah dikenali.
- Di tab **Draft**, tekan **Lanjutkan** untuk memuat isian ke formulir, lalu buat dokumen kapan saja. Menekan Simpan draft lagi memperbarui draft yang sama.
- Draft otomatis dihapus setelah dokumen berhasil dibuat. Draft tidak muncul di daftar "Saya" maupun di Perangkat Ajar.
- Bila pembuatan gagal (misalnya server AI sibuk atau kode 429), pesan galat mengingatkan untuk menekan Simpan draft.
- Draft memakai koleksi `modulAjar` yang sudah ada, jadi `firestore.rules` dan `api/modul.js` tidak perlu diubah.

## 6p. Salin Prompt untuk AI Lain

Di semua generator (Modul, ATP, KKTP, Prota, Promes, Bahan Ajar, LKPD, Rubrik, Bank Soal) ada tombol **Salin prompt untuk AI lain**, di samping Simpan draft. Tombol ini tidak memanggil AI aplikasi, jadi tidak memakai kuota Gemini sekolah.

1. Isi formulir seperti biasa, lalu tekan tombol itu. Aplikasi menyusun satu prompt lengkap (peran, aturan format, data isian, dan tugas) dari isian yang sama.
2. Tekan **Salin prompt**, lalu tempel di Gemini, Claude, Grok, atau ChatGPT di akun guru masing-masing. Tersedia pintasan ke keempatnya. Dokumen yang panjang (misalnya modul 4 bagian) digabung dalam satu prompt; bila balasan terpotong, ketik "lanjutkan".
3. Opsional: tempel hasilnya di kolom langkah 2, lalu **Buka di editor**. Hasil bisa disunting, disimpan, dicetak PDF, atau diunduh Word. Pagar kode (```) dari AI lain dibersihkan otomatis. Untuk Promes, tabel materi dari AI lain diubah menjadi tabel pekan seperti biasa.
4. Saat pembuatan di aplikasi gagal, pesan galat menyebut tombol ini sebagai pilihan.

Catatan teknis: logika prompt disalin dari `api/modul.js` ke `index.html` (fungsi `susunPromptKlien`). Bila prompt di server diubah, ubah juga salinan di `index.html`. `firestore.rules` dan `api/modul.js` tidak berubah. Ingatkan guru agar tidak menempelkan data pribadi siswa ke AI luar.

## 6q. Context Bar, Urutan Menu, dan Penautan Data Modul Ajar

**Context Bar.** Di atas halaman Modul Ajar, Evaluasi Belajar, dan Kalender/CP admin tampil bar "Konteks aktif":
- **Tahun ajaran** diambil dari Kalender Pendidikan (admin mengisinya di sana). Bila kosong, bar mengingatkan admin.
- **Semester** otomatis mengikuti tanggal hari ini dan tanggal semester di Kalender. Bisa diganti manual.
- **Mata pelajaran** dan **Fase** (khusus guru) berasal dari distribusi pengampu. Fase diturunkan dari kelas (X = E, XI dan XII = F).
- Pilihan tersimpan per akun di browser. Semua formulir (ATP, Prota, Promes, KKTP, modul, dan seterusnya) dan menu Perangkat Ajar memakainya sebagai isian awal. Mengganti konteks juga memperbarui formulir yang sedang terbuka.

**Urutan menu Modul Ajar** kini bernomor: 1 Capaian Pembelajaran, 2 ATP, 3 Kalender Pendidikan, 4 Prota, 5 Promes, 6 KKTP, 7 Generator Modul Ajar, 8 Bahan Ajar, 9 LKPD, 10 Rubrik Penilaian, 11 Bank Soal, 12 Perangkat Ajar.

**Tarik data antar-dokumen.** Tombol Tarik muncul di formulir yang bergantung pada dokumen sebelumnya. Sumbernya adalah dokumen yang sudah disimpan di "Saya", dicocokkan dengan mapel dan fase pada formulir:
- Prota: tarik TP dan JP dari ATP. KKTP: tarik TP dari ATP.
- Generator Modul dan Bank Soal: tarik TP (beserta materi dan JP) dari ATP, serta kriteria dari KKTP. Pada modul, jumlah pertemuan disesuaikan dengan total JP.
- Bahan Ajar dan LKPD: tarik dari Modul Ajar (topik dan tujuan) atau dari ATP.
- Rubrik: tarik TP dan level KKTP.
- Hasil tarikan masuk ke kolom baru "Tujuan pembelajaran dan KKTP terpilih" (maksimal 2.500 karakter), dikirim ke AI sebagai acuan utama, dan ikut tersalin dalam fitur Salin prompt.
- Tarik membaca tabel Markdown dokumen sumber (kolom Tujuan Pembelajaran, Alokasi/JP, dan level KKTP). Dokumen yang sudah disunting hingga kolomnya berubah mungkin tidak terbaca.

**Perangkat Ajar** kini diurutkan sesuai alur (ATP, Prota, Promes, KKTP, modul, bahan ajar, LKPD, rubrik, soal) dan memuat halaman Capaian Pembelajaran sesuai fase di bagian depan.

**Belum dibuat:** Kalender Pendidikan masih satu dokumen untuk satu tahun ajaran, belum bisa menyimpan beberapa tahun ajaran sekaligus.

**Pemasangan:** ganti `index.html` dan **`api/modul.js`** (ada kolom baru `tp`). `firestore.rules` tidak berubah.

## 6r. Saklar Tahun Ajaran dan Semester, Arsip, dan Tarik Kembali

**Periode aktif** disimpan di `settings/periode` dan dipakai Context Bar serta semua formulir Modul Ajar sebagai tahun ajaran dan semester. Bila belum pernah diatur, bawaannya dihitung dari tanggal hari ini (Juli sampai Desember = Ganjil).

**Admin: menu Administrasi Kelas > Periode & Arsip**
- Tombol **Ganti periode** membuka wizard: tahun ajaran baru (format 2026/2027), semester, catatan, dan pilihan data yang dikosongkan setelah diarsipkan.
- Urutan kerja: baca data, simpan arsip, **periksa arsip (jumlah bagian dan jumlah data harus cocok)**, baru kosongkan data terpilih, terakhir ganti periode. Bila pemeriksaan gagal, tidak ada data yang dihapus dan periode tidak berubah.
- Yang diarsipkan: dokumen Perangkat Ajar, jadwal mengajar, distribusi pengampu, nilai, absensi kelas dan jurnal, pelanggaran, izin, bimbingan, serta pengaturan (kalender, jadwal umum, KKTP).
- Pilihan kosongkan (bawaan): Absensi Kelas dan Jurnal, serta skor nilai (bobot dan KKTP tetap). Opsional: dokumen Perangkat Ajar dan Jadwal Mengajar. Mengosongkan data butuh mengetik GANTI.
- **Tidak ikut dikosongkan:** absensi harian siswa (selfie dan GPS), akun, kelas, mapel, distribusi pengampu, pelanggaran, izin, dan bimbingan. Absensi harian tidak masuk arsip karena datanya besar dan sudah bertanggal; rekapnya tetap bisa disaring berdasarkan tanggal.
- Daftar arsip bisa dibuka per kategori dan dihapus. Setelah mengganti periode, perbarui tanggal semester di Kalender Pendidikan.

**Guru: menu Administrasi Kelas > Arsip Periode.** Guru hanya melihat data miliknya sendiri. Tombol **Tarik** menyalin ke periode aktif:
- Dokumen Perangkat Ajar menjadi dokumen baru di tab Saya.
- Jadwal mengajar (ditolak bila bentrok atau bukan lagi pengampu).
- Komponen, bobot, dan KKTP nilai (hanya bila nilai periode aktif untuk kelas dan mapel itu masih kosong, agar skor baru tidak tertimpa).
- Admin dapat menarik distribusi pengampu dan memulihkan pengaturan kalender, jadwal umum, dan KKTP dari arsip.

**Batasan:** arsip berupa snapshot yang hanya bisa dibaca; belum ada fitur mengaktifkan kembali periode lama. Arsip disimpan di Firestore dalam potongan maksimal 600 KB; sekolah dengan data absensi kelas sangat besar akan memakai banyak pembacaan saat mengarsipkan (kuota gratis 50.000 pembacaan per hari), jadi sebaiknya mengganti periode di luar jam sibuk. Hak "hanya bisa dibaca" ditegakkan oleh aplikasi, bukan aturan Firestore.

**Pemasangan:** ganti `index.html` dan publikasikan ulang `firestore.rules` (aturan baru `settings/periode`, `arsipPeriode`, dan admin boleh menghapus `modulAjar`). Uji dulu di Rules Playground dan coba ganti periode dengan data kecil sebelum dipakai sungguhan.

## 6s. Ikon menu sidebar unik

- Setiap menu di sidebar kini punya ikon sendiri (admin 21 ikon, guru 22 ikon, tidak ada yang kembar dalam satu peran).
- 25 ikon baru ditambahkan ke daftar `ICONS`; pemetaan menu ke ikon ada di `NAV_IC` (di atas `NAV_SISWA`). Untuk mengganti ikon sebuah menu, ubah nama ikonnya di `NAV_IC`.
- Hanya `index.html` yang berubah. `firestore.rules` dan `api/modul.js` tidak berubah.

## 6t. Tema "intelly" tahap 1 (mode terang)

- Tahap 1 mencakup: latar krem, sidebar hitam berbentuk kapsul dengan item aktif berupa pil putih dan indikator pink, tombol dan tab aktif berwarna hitam, kartu bergaris tipis tanpa bayangan berat, Beranda berwarna pink pastel, chip konteks berbentuk pil, serta bar navigasi bawah di ponsel.
- Mode gelap tidak diubah. Aturan tema ada di blok CSS terakhir (komentar "Tahap 1 tema 'intelly'"); hapus blok itu untuk kembali ke tema hijau.
- Halaman login, tabel, dan kartu statistik belum disentuh (tahap berikutnya).
- Hanya `index.html` yang berubah.

## 6u. Tema "intelly" tahap 2 (palet hijau sage)

- Warna Beranda dan hero memakai hijau sage (`#DCEBD3` ke `#C9E3DA`) dengan sorot kuning lembut, bukan pink. Indikator menu aktif hijau `#9CC46C`, avatar dan label berwarna peach, aksen kartu biru muda dan kuning mentega.
- Kartu statistik kehadiran berwarna pastel: Hadir hijau, Terlambat kuning, Izin biru, Sakit peach, Alpha terakota muda, Belum beige.
- Dashboard admin dan halaman Kehadiran Kelas (wali) kini punya grafik donut kehadiran dengan persentase di tengah. Fungsinya `donutKehadiran` di `index.html`.
- Tabel berlatar beige dengan sudut membulat, login memakai latar krem-sage dan tombol hitam.
- Mode gelap tidak diubah. Untuk kembali ke tema hijau lama, hapus dua blok CSS terakhir (komentar "Tahap 1" dan "Tahap 2").

## 6v. Perbaikan tab, profil, perangkat ajar, hapus semua

- **Tab aktif terbaca:** tab yang sedang dipilih (mis. "Buat ATP") kini hitam berteks putih; sebelumnya putih di atas putih.
- **Profil:** nama dan foto di pojok kanan atas kini tombol yang membuka menu Profil.
- **Perangkat Ajar:** tombol "Pilih semua" dan "Kosongkan pilihan" serta penghitung dokumen terpilih.
- **Hapus semua (Data Master):** tombol ada di Data Kelas, Data Siswa, Data Guru, dan Mata Pelajaran. Wajib mengetik HAPUS. Data Siswa memakai filter kelas yang sedang dipilih. Kelas yang masih punya siswa dan mapel yang masih dipakai pengampu dilewati. Data Wali Kelas tidak punya tombol ini karena hanya berisi penugasan, bukan data.
- Hanya `index.html` yang berubah.

## 6w. Absen Harian Kelas

- **Menu:** grup "Absen Harian Kelas" untuk **admin** dan **guru BK** (akun guru dengan centang BK), berisi Input Absen Harian, Laporan Absensi, dan Pengajuan Izin/Sakit.
- **Input:** pilih tanggal dan kelas, ubah status tiap siswa (H/S/I/A), lalu simpan. Siswa dengan izin atau sakit yang sudah disetujui terisi otomatis. Satu dokumen per kelas per hari (`absenHarianKelas/{kelasId_tanggal}`).
- **Laporan per hari:** daftar semua kelas dengan status Sudah isi / Belum isi (baris belum isi diberi warna), jumlah H/S/I/A, persentase hadir, pengisi, dan jam simpan. Bisa dicetak PDF dan diunduh CSV.
- **Laporan per bulan:** ringkasan semua kelas (hari sekolah, terisi, belum diisi), atau pilih satu kelas untuk melihat rekap per siswa dan daftar tanggal yang belum diisi.
- **Izin/Sakit:** verifikasi pengajuan siswa seperti menu admin, ditambah tombol "Catat izin/sakit" untuk izin yang dilaporkan sekretaris atau orang tua (langsung disetujui, tanpa lampiran).
- **Integrasi absen manual:** bila Aktivasi Absen dimatikan (absen manual aktif), data ini menjadi status awal di Absensi Kelas guru mapel dan sumber utama rekap harian admin/wali kelas. Guru mapel tetap bisa mengubah status per jam pelajaran.
- **Aturan Firestore (publikasikan ulang):** koleksi baru `absenHarianKelas` (baca admin dan guru, tulis admin dan BK); guru BK boleh membaca dan memutuskan pengajuan izin serta membaca lampirannya; admin dan BK boleh mencatat izin manual.
- **Akun sekretaris:** belum ada. Saat ini sekretaris melapor ke admin/BK yang menginput. Opsi akun siswa khusus sekretaris dapat ditambahkan kemudian.

## 6x. Akun Sekretaris Kelas (siswa)

- **Menetapkan sekretaris:** admin membuka Data Siswa, klik Edit, lalu centang "Sekretaris kelas". Daftar siswa menandainya dengan "Sekretaris kelas". Satu kelas boleh punya lebih dari satu sekretaris (mis. sekretaris 1 dan 2). Sekretaris perlu keluar dan masuk lagi agar menunya muncul.
- **Menu siswa:** sekretaris melihat menu "Absen Harian Kelas" (di "Lainnya" pada ponsel). Isinya form absen kelasnya sendiri, **hanya hari ini**. Koreksi hari lain dilakukan guru BK atau admin.
- **Aturan Firestore (publikasikan ulang):** fungsi baru `isSekretaris()`. Sekretaris boleh membaca daftar teman sekelas (hanya kelasnya sendiri) dan membaca/menulis `absenHarianKelas` untuk kelasnya sendiri dengan tanggal hari ini (WIB, dicek server). Tidak ada akses ke laporan, izin, atau kelas lain. Dokumen siswa memuat `noHP`, sehingga secara teknis sekretaris dapat membaca nomor HP teman sekelas lewat aturan ini; hapus kolom itu dari data siswa bila tidak diinginkan.
- Absen yang diisi sekretaris tampil di Laporan Absensi (admin/BK) dengan nama pengisi, dan tetap bisa diubah admin/BK.

## 6y. OSIS: pencarian nama + tampilan sage terang

- **Lapor pelanggaran (OSIS):** kolom NIS diganti pencarian nama. Ketik sebagian nama atau kelas (mis. "aisyah", "X-1"), saran siswa beserta kelasnya muncul. NIS juga masih bisa diketik. Kolom jenis pelanggaran juga berupa pencarian (kode, uraian, atau kelompok) dan menampilkan poinnya.
- **Daftar pencarian siswa:** disimpan dalam satu dokumen `settings/direktoriSiswa` (hanya nama dan kelas, tanpa nomor HP). Terisi otomatis saat admin menambah, mengubah, menghapus, atau mengimpor siswa. **Untuk data siswa yang sudah ada, admin perlu menekan "Sinkronkan pencarian" di Data Siswa satu kali.** Sebelum itu, form OSIS memakai pencarian NIS seperti sebelumnya.
- **Aturan Firestore (publikasikan ulang):** `settings/direktoriSiswa` dapat dibaca admin, guru, dan siswa pengurus OSIS; hanya admin yang boleh menulis.
- **Tampilan:** sidebar dan bar bawah kini sage terang (`#E5EDDC`) dengan menu aktif hijau tua (`#2F6B4F`). Tombol utama, tab aktif, dan progress bar memakai hijau tua yang sama. Mode gelap tidak berubah. Untuk kembali ke sidebar hitam, hapus blok CSS terakhir berkomentar "Tahap 3".

## 6z. Halaman login mengikuti sidebar (Tahap 4 tema)
- Latar login kini gradien sage `#E5EDDC` ke krem, kartu login memakai hijau tua `#2F6B4F` untuk tab aktif dan tombol Masuk, serta kotak akun contoh bernuansa sage.
- Hanya CSS (blok "Tahap 4" di akhir `<style>`); mode gelap tidak diubah. Untuk membatalkan, hapus blok itu.
- Tidak ada perubahan `firestore.rules` atau `api/modul.js`.

## 6aa. Catatan siswa di Jurnal, menu Kelompok, Denah Tempat Duduk
**Perbaikan tombol:** tombol sekunder (biru muda/putih/merah muda) tidak lagi berubah menjadi hijau tua saat disentuh sehingga tulisannya tetap terbaca.

**Jurnal Mengajar, Catatan siswa selama KBM** (di bawah Kegiatan pembelajaran):
- Pilih jenis (kesan positif/negatif), centang satu atau beberapa siswa (ada pencarian nama), pilih template, dan/atau tulis catatan lain, lalu "Tambahkan catatan". Isian yang belum ditambahkan ikut tersimpan saat menekan Simpan.
- Template ada di konstanta `CATATAN_POS` dan `CATATAN_NEG` dalam `index.html`; ubah di sana bila ingin menyesuaikan.
- Maksimal 40 catatan per pertemuan. Catatan tampil di daftar jurnal (hijau/merah) dan ikut ke CSV dan PDF. Disimpan di dokumen `absensiKelas` (kolom `catatan`).

**Kelompok** (guru, bagian Administrasi Kelas): tab Jumlah Anggota, Jumlah Kelompok, dan Reset. Siswa yang tidak hadir bisa dikeluarkan lewat "Siswa yang ikut". Pembagian acak dan seimbang (selisih antar kelompok maksimal 1 siswa), bisa diacak ulang, disimpan, dan dicetak PDF. Reset menghapus kelompok tersimpan. Koleksi: `kelompokKelas`.

**Denah Tempat Duduk** (guru): atur baris (1-10), kursi per baris (1-10), dan lorong. Ketuk nama siswa lalu ketuk kursi. Ketuk siswa yang sudah duduk lalu ketuk kursi lain untuk memindah atau menukar. Ada Acak semua, Urut abjad, Kosongkan semua, Simpan, dan Cetak PDF. Koleksi: `denahKelas`. Kelompok dan denah bersifat per guru per kelas.

**firestore.rules:** ada perubahan pada `absensiKelas` (kolom `catatan`) dan dua koleksi baru. **Publikasikan ulang `firestore.rules`** dan uji dulu di Rules Playground.

## 6ab. Surat Pernyataan dan Surat Panggilan Ortu untuk guru BK
- Akun guru BK kini punya dua submenu baru di grup **Catatan Kedisiplinan**: **Surat Pernyataan** dan **Surat Panggilan Ortu** (di bawah Laporan Pelanggaran). Grup ini sebelumnya bernama "Kedisiplinan" dan kini bernama sama dengan grup di akun admin.
- Isinya sama dengan halaman admin: daftar siswa yang poinnya sudah mencapai tahap surat, tombol **Buat**, **Buat manual**, riwayat surat, dan **Cetak** (PDF dengan kop, nomor surat, kolom tanda tangan, dan tanda terima untuk surat panggilan).
- Menghapus surat tetap hanya untuk admin, jadi tombol hapus tidak tampil di akun BK.
- Tidak ada perubahan `firestore.rules` dan `api/modul.js`; aturan yang ada sudah mengizinkan guru BK membaca dan membuat dokumen `surat`. Cukup ganti `index.html`.

## 6ac. Revisi 28/12/2026: Nilai & Leger, username guru, instal PWA, copyright
**Nilai & Leger > Bobot & KKTP**
- **Penilaian ceklis:** tiap komponen punya pilihan jenis **Angka** atau **Ceklis**. Pada Input Nilai komponen ceklis berupa kotak centang: dicentang = 100, tidak dicentang = 0. Nol dihitung setelah siswa itu punya minimal satu nilai lain, sehingga siswa yang belum dinilai sama sekali tetap kosong. Di PDF komponen ceklis tampil sebagai tanda centang atau silang. Komponen Kehadiran Kelas tetap otomatis.
- **Deskripsi nilai:** admin/guru mengisi teks deskripsi untuk predikat A, B, C, dan D (ada teks bawaan; tombol "Kembalikan bawaan"). Teks muncul otomatis pada kolom Deskripsi di Input Nilai, CSV, dan PDF sesuai predikat nilai akhir siswa. `{nama}` diganti nama siswa. Disimpan di dokumen `nilai` (kolom `desk`).
- **Warna nilai:** merah (rendah) menjadi kuning lalu hijau. Hijau mulai tepat di KKTP mapel; di bawah KKTP warnanya bergradasi dari merah, jingga, kuning, lalu hijau muda. Warna dipakai pada kolom angka, kolom Akhir, dan sel Leger. Ada bilah skala di atas tabel dan pratinjau di tab Bobot & KKTP. Warna belum ikut ke PDF.
- **firestore.rules:** koleksi `nilai` kini menerima kolom `desk`. Publikasikan ulang `firestore.rules` dan uji dulu di Rules Playground.

**Username guru** boleh memakai titik (.), @, garis bawah (_), dan strip (-), 3-64 karakter, diawali dan diakhiri huruf atau angka (contoh `budi.santoso@sman1cw.sch.id`). Berlaku di form Data Guru, impor guru, dan login. Siswa (NIS) tetap huruf kecil, angka, dan strip. Username lama tetap berlaku.

**Instal sebagai aplikasi (PWA)**
- File baru di akar repositori: `manifest.webmanifest`, `sw.js`, dan folder `icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`). `vercel.json` ikut diperbarui. Unggah semuanya ke GitHub dengan struktur yang sama; folder `icons` dibuat dengan "Add file > Create new file" lalu mengetik `icons/nama-file`, atau lewat unggah folder.
- Saat pertama kali tautan dibuka, muncul kartu "Pasang Nerin Smartschool" dengan tombol Pasang dan Nanti (Chrome/Edge di Android dan komputer). Di iPhone/iPad kartu berisi petunjuk Bagikan > Tambah ke Layar Utama. Kartu hanya muncul sekali per perangkat, tidak muncul bila sudah terpasang atau halaman dibuka di dalam iframe (misalnya Blogger). Kartu "Pasang aplikasi" di halaman dalam tetap ada.
- Instal hanya tersedia lewat HTTPS (alamat Vercel). Di mode preview (file lokal) service worker tidak aktif.

**Halaman login:** di bawah kartu tampil "Copyright © gzsurya".
