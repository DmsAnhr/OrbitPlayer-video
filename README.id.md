<p align="center">
  <img src="build/icon.png" width="128" alt="Ikon Orbit Player">
</p>

<h1 align="center">Orbit Player</h1>

<p align="center">
  Pemutar video untuk macOS yang bisa dikendalikan penuh lewat keyboard dan langsung terbuka di folder <code>~/Movies</code>.<br>
  Ada thumbnail, folder, dan kontrol ala Netflix yang tidak menutupi subtitle.
</p>

<p align="center">
  <a href="README.md">English</a> · Bahasa Indonesia
</p>

<p align="center">
  <img src="docs/screenshots/library-dark.png" width="49%" alt="Pustaka, mode gelap">
  <img src="docs/screenshots/library-light.png" width="49%" alt="Pustaka, mode terang">
</p>
<p align="center">
  <img src="docs/screenshots/player.png" width="98%" alt="Player dengan kontrol transparan selebar layar">
</p>
<p align="center"><sub>Screenshot memakai video contoh buatan sendiri.</sub></p>

## Kenapa dibuat

Aku ingin pemutar yang cocok dengan caraku menonton: buka app, langsung lihat folder film, pilih satu, lalu kendalikan semuanya dengan tombol panah. Orbit Player hanya melakukan itu. Tanpa akun, tanpa koneksi internet, tanpa database. App ini hanya membaca satu folder.

## Fitur

**Pustaka**

- Langsung terbuka di `~/Movies`, dengan sidebar pohon folder, kartu folder, dan grid thumbnail lengkap dengan durasi.
- Tombol untuk menampilkan atau menyembunyikan folder tersembunyi (`⇧⌘.`, sama seperti di Finder).
- Pencarian (`⌘F`), urutkan berdasarkan nama / terbaru / ukuran, riwayat kembali dan maju (`⌘[` / `⌘]`), dan muat ulang (`⌘R`).
- Thumbnail dibuat sekali lalu disimpan di komputermu.
- Mengikuti tampilan terang atau gelap sistem, dengan sidebar tembus pandang.

**Player**

- Kontrol selebar layar dan sepenuhnya transparan, tanpa panel latar, jadi subtitle yang menempel di video tetap terbaca. Kontrol menghilang sendiri saat mouse diam.
- Indikator layar berbentuk lingkaran dan hanya berisi ikon: putar/jeda di tengah, maju di sisi kanan, mundur di sisi kiri, dan cincin volume yang terisi dari 0 sampai 100%.
- Setiap video diputar dari `0:00`. Tidak ada riwayat tontonan yang disimpan.
- Lanjut otomatis ke video berikutnya di folder yang sama, dengan kecepatan 0,5× sampai 2×.
- Judul di bar kontrol adalah nama file tanpa ekstensi.

## Shortcut keyboard

| Tombol | Fungsi |
| --- | --- |
| `Spasi` | Putar / jeda |
| `←` / `→` | Mundur / maju 5 detik |
| `↑` / `↓` | Volume naik / turun 5% |
| `F` | Buka atau tutup layar penuh |
| `Esc` | Keluar layar penuh |
| `M` | Senyap |
| `N` / `P` | Video berikutnya / sebelumnya di folder |
| `[` / `]` | Putar lebih lambat / lebih cepat |
| `Backspace` atau `⌘[` | Kembali ke pustaka |
| Klik dua kali pada video | Layar penuh |

Pustaka: `⇧⌘.` folder tersembunyi · `⌘F` cari · `⌘R` muat ulang · `⌘[` / `⌘]` riwayat.

## Pasang

Kamu perlu macOS, Node.js (versi terbaru, 20 ke atas), dan npm. Belum ada file unduhan siap pakai, jadi app dibuild sendiri. Prosesnya sekitar beberapa menit.

```bash
git clone https://github.com/<username-kamu>/orbit-player.git
cd orbit-player
bash build-mac.sh
```

Perintah ini membuild app sesuai arsitektur Mac-mu dan memasangnya ke `/Applications/Orbit Player.app`.

Untuk menjalankan dari source tanpa memasang:

```bash
npm install
npm start
```

### Satu build untuk Intel dan Apple Silicon

```bash
bash build-mac.sh universal
```

Hasilnya `dist/OrbitPlayer-universal.zip`. Di Mac satunya, ekstrak, seret app ke Applications, lalu hapus flag karantina:

```bash
xattr -cr "/Applications/Orbit Player.app"
```

> App ini hanya ditandatangani ad-hoc dan belum dinotarisasi Apple, jadi macOS bisa memblokir salinan yang diunduh atau dikirim lewat AirDrop sampai kamu menjalankan perintah di atas. Saat pertama dibuka, macOS juga meminta izin mengakses folder Movies. Pilih **Izinkan**.

## Format yang didukung

Pustaka menampilkan `mp4 m4v mov mkv webm avi wmv flv mpg mpeg ts m2ts mts 3gp ogv`.

Pemutaran memakai dekoder video bawaan Electron (Chromium), bukan pemutar bawaan macOS. MP4 / MOV / M4V dengan H.264 dan WebM berjalan baik. Apakah file MKV, AVI, WMV, atau HEVC bisa diputar tergantung codec di dalamnya. Kalau sebuah file tidak bisa didekode, Orbit Player menawarkan **Buka dengan app lain** dan **Tampilkan di Finder**.

## Memakai folder lain

Foldernya adalah satu konstanta di bagian atas [`main.js`](main.js):

```js
const ROOT = path.join(app.getPath('home'), 'Movies');
```

Ganti ke folder lain, misalnya `path.join(app.getPath('home'), 'Downloads')`, lalu build ulang. App menolak membaca apa pun di luar folder itu.

## Cara kerja

- **Electron + JavaScript biasa.** Tanpa framework dan tanpa bundler, jadi seluruh app sekitar 1.400 baris yang bisa dibaca sekali duduk.
- **Thumbnail** digambar dari elemen `<video>` tersembunyi ke canvas, lalu disimpan sebagai JPEG kecil di folder data app. Kalau Chromium tidak bisa membaca sebuah file, QuickLook macOS dipakai sebagai cadangan.
- **Privasi.** App tidak melakukan permintaan jaringan dan tidak punya analitik. Tampilan berjalan dalam sandbox dengan context isolation dan Content-Security-Policy, dan semua akses file lewat lapisan IPC kecil di `main.js` yang menolak path di luar folder utama.

```
orbit-player/
├── main.js            # jendela, menu, daftar folder, cache thumbnail (proses utama)
├── preload.js         # API kecil yang diberikan ke tampilan
├── renderer/
│   ├── index.html
│   ├── style.css
│   └── app.js         # pustaka + player
├── build/icon.png     # ikon app (1024×1024)
└── build-mac.sh       # build, tanda tangan ad-hoc, pasang
```

## Ide pengembangan

- File subtitle (`.srt` / `.vtt`)
- "Buka Dengan → Orbit Player" dari Finder, dan seret-lepas file
- Pemilih folder, bukan folder tetap
- Antarmuka multi-bahasa
- Build untuk Windows dan Linux. Kodenya sebagian besar portabel, tetapi belum diuji di luar macOS.

Issue dan pull request dipersilakan.

## Lisensi

[MIT](LICENSE)
