# ReHue

Aplikasi lemari pakaian pintar untuk Android, dibuat dengan React Native (Expo) dan JavaScript.

Dibuat oleh Zahra Ramadhani Putri.

**Coba versi web:** https://rehue.expo.app

| Beranda | Lemari | Palet warna | Statistik |
|---|---|---|---|
| ![Beranda dengan ide outfit](docs/beranda.png) | ![Lemari berisi pakaian](docs/lemari.png) | ![Pilihan palet warna](docs/palet.png) | ![Statistik pemakaian](docs/statistik.png) |

Gambar di atas memakai data contoh.

ReHue membantu mengelola pakaian, menemukan palet warna yang cocok, menyusun outfit dengan Rule-Based Filtering, dan mendonasikan pakaian yang sudah lama tidak dipakai.

| Bagian | Status |
|---|---|
| Tambah pakaian dari kamera atau galeri, warnanya ditebak dari foto | Selesai |
| Catat pemakaian dan tandai yang lama tidak dipakai | Selesai |
| Color analysis dengan selfie, 12 palet | Selesai. Pengguna yang memilih, bukan aplikasi yang menilai wajah |
| Ide outfit dengan aturan (Rule-Based Filtering) | Selesai |
| Cuaca per kota | Selesai. Kota diketik atau dari GPS, dan bisa ditentukan sendiri kalau gagal dimuat |
| Kotak donasi dan bagikan daftarnya | Selesai, tidak terhubung dengan organisasi mana pun |
| Cadangkan dan pulihkan lewat file | Selesai |
| Pengingat harian dan statistik lemari | Selesai |
| Akun dan sinkronisasi antar-HP | Belum dibuat. Data hanya ada di HP |

## Menjalankan di HP Android

1. Pasang **Expo Go untuk SDK 54** dari https://expo.dev/go?sdkVersion=54&platform=android&device=true. Jangan dari Play Store, karena di sana hanya ada versi terbaru. Kalau versi lain sudah terpasang, hapus dulu.
2. Di folder ini, jalankan `npm install`, cukup sekali.
3. Jalankan `npx expo start`.
4. Sambungkan HP dan laptop ke Wi-Fi yang sama, lalu pindai kode QR di terminal lewat Expo Go.

Pesan `Project is incompatible with this version of Expo Go` berarti versi Expo Go-nya belum 54. Matikan pembaruan otomatis Expo Go di Play Store supaya tidak berganti lagi.

Kalau HP tidak tersambung, hentikan dengan `Ctrl + C`, lalu coba `npx expo start --tunnel`.

Tes hitungannya: `npm test`.

Membuat `.apk`: `npx eas-cli@latest build -p android --profile preview`.

Memperbarui versi web: `npx expo export -p web`, lalu `npx eas-cli@latest deploy --prod`.

## Isi folder

| Folder | Isi |
|---|---|
| `app/` | Halaman. `(tabs)` untuk menu bawah, `pakaian/` untuk tambah dan detail |
| `components/` | Bagian tampilan. Warna dan font ada di `theme.js` |
| `context/` | Data yang dipakai semua halaman |
| `data/` | Jenis pakaian, warna, palet, dan isi contoh |
| `hooks/` | Pengambilan cuaca untuk halaman |
| `services/` | Penyimpanan, foto, warna dari foto, cuaca, lokasi, pengingat, dan cadangan |
| `utils/` | Hitungan: `wear.js` untuk pemakaian, `outfit.js` untuk ide outfit, `draping.js` untuk color analysis, `color.js` untuk warna foto |
| `tests/` | Tes otomatis |

## Aturan pakaian yang lama tidak dipakai (`utils/wear.js`)

Lama tidak dipakai = hari ini dikurangi tanggal terakhir dipakai.

| Lama | Status |
|---|---|
| Kurang dari 90 hari | Normal |
| 90 sampai 179 hari | Jarang dipakai, diutamakan di ide outfit |
| 180 hari atau lebih | Disarankan untuk ditinjau atau didonasikan |

Pakaian untuk acara khusus tidak ditandai.

## Aturan ide outfit (`utils/outfit.js`)

1. **Saring:** hanya pakaian di lemari yang bukan untuk acara khusus.
2. **Pasangkan:** setiap atasan dengan setiap bawahan. Terusan berdiri sendiri.
3. **Beri poin:**

| Aturan | Poin |
|---|---|
| Warnanya ada di palet pengguna | +3 per pakaian |
| Hanya nuansanya yang sama dengan palet | +1 per pakaian |
| Sudah 90 hari atau lebih tidak dipakai | +2 per pakaian |
| Baru dipakai kemarin | -4 per pakaian |
| Bahan tipis saat suhu tertinggi 30 °C atau lebih | +2 per pakaian |
| Bahan tebal saat suhu tertinggi 30 °C atau lebih | -3 per pakaian |
| Bahan tebal saat suhu tertinggi 24 °C atau kurang | +2 per pakaian |
| Bawahan putih atau krem saat peluang hujan 60% atau lebih | -2 per pakaian |
| Salah satunya warna netral, atau terusan | +2 per outfit |
| Warna hangat bertemu warna sejuk | -2 per outfit |

Poin per pakaian dirata-rata, lalu ditambah poin per outfit.

4. **Ambil tiga tertinggi,** sebisa mungkin dengan pakaian yang berbeda.
5. **Lengkapi** dengan hijab dan sepatu yang paling serasi kalau ada. Luaran ditambahkan saat dingin atau mungkin hujan.

## Color analysis (`utils/draping.js`)

1. Pengguna mengambil selfie dan menjawab tiga pertanyaan.
2. Selfie ditampilkan dengan latar warna yang berbeda, lalu pengguna memilih tiga kali: hangat atau sejuk, terang atau gelap, dan satu dari tiga palet dalam musim itu.
3. Pilihan itu menentukan palet. Kuis hanya mengecek apakah nuansanya searah.

Selfie hanya diproses di HP dan tidak disimpan. Hasilnya panduan gaya, bukan ukuran ilmiah.

## Privasi

Pakaian, foto, dan catatan disimpan di HP. Yang dikirim ke internet hanya titik tengah kota yang dipilih, ke Open-Meteo. GPS hanya dibaca saat tombolnya ditekan, untuk mencari kota terdekat, dan titiknya tidak disimpan. File cadangan dibuat hanya saat diminta, dan pengguna sendiri yang memilih tempat menyimpannya. Aplikasi ini tidak memakai API key.

## Pengujian

Sudah dicoba di HP Android: `.apk` terpasang, data tetap tersimpan, analisis warna, dan cuaca.

Belum diuji:

- Notifikasi pengingat di jam yang dipilih.
- Mencadangkan dan memulihkan foto di HP.
- Versi web di iPhone. Di versi web, pengingat tidak tersedia dan ruang penyimpanan foto terbatas.
- Pembaca layar TalkBack.

## Inspirasi

ReHue terinspirasi dari gerakan Setali Indonesia, Tukar Baju (Zero Waste Indonesia), dan Give2Pick. Nama dan logo mereka milik masing-masing, dan tidak ada kerja sama resmi.

## Sumber

Cuaca: [Open-Meteo.com](https://open-meteo.com) (CC BY 4.0). Daftar kota: [wilayah-indonesia](https://github.com/yusufsyaifudin/wilayah-indonesia) (ODbL 1.0). Font: Plus Jakarta Sans (OFL).
