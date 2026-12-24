# Website Ucapan Ulang Tahun — Andy Kuntjoro #27

Website ucapan ulang tahun interaktif berbasis single-page (multi-step) bertema jersey tim voli biru (navy, electric blue, putih, dan aksen emas).

## Struktur File
- `index.html` — Struktur utama 5 halaman/state
- `styles.css` — Tema warna, responsivitas mobile & desktop, animasi 3D card flip, amplop, kue, dan lilin
- `app.js` — Logika interaktif, tebak kartu (scripted), mini-game voli (skor 5), audio player, dan partikel bunga/confetti
- `assets/` — Ilustrasi karakter anime voli biru (`player_spiker.jpg`, `player_setter.jpg`, `player_libero.jpg`)

## Cara Mengganti Audio Latar dari TikTok
1. Unduh audio dari link TikTok referensi: https://vt.tiktok.com/ZSGoB9whH/
2. Konversi/simpan file audionya sebagai MP3 bernama `music.mp3`.
3. Letakkan di dalam folder `assets/` sehingga path-nya menjadi `assets/music.mp3`.
4. Buka `index.html` di browser dan klik tombol speaker di pojok kanan atas.

> Catatan: Selama `assets/music.mp3` belum diletakkan, tombol speaker otomatis memutar melodi kotak musik lembut bawaan (Web Audio API) agar interaksi audio tetap berjalan lancar.
