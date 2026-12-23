# Website Gaboncosplis

Website keuangan pribadi buat yang gajian bulanan: catat sekalimat, langsung tau aman jajan berapa hari ini sampai gajian.
Satu kode buat HP (gaya website, header di atas) dan laptop (sidebar), ngikutin **Gaboncosplis Design System**:
5 palet (Biru, Burgundy, Pink, Oranye, Citrus) × terang/gelap, liquid glass, sistem grafik, dan sistem gerak.

Kode ini kode yang sama yang dipakai buat motret semua layar di kanvas mockup, jadi tampilannya sama persis.

## Jalanin

```bash
cd web
npm install
npm run dev        # http://127.0.0.1:8800, langsung dari src/
npm run build      # hasilnya di dist/, tinggal taruh di hosting statis mana aja
node serve.mjs dist
```

## Tahap 1 (sekarang): layar lengkap, data di browser

- **Akun**: daftar langsung pakai email + kata sandi, masuk, keluar, hapus akun. Kata sandi disimpen sebagai hash PBKDF2-SHA256
  (210.000 putaran, garam acak), nggak pernah polos. Akun sama datanya kesimpen di browser ini (`localStorage`), per akun.
- **Akun baru mulai kosong**, lewat onboarding. Data contoh (Raka, Dinda, Sekar, Fajar) jalan di sesi terpisah,
  nggak nyampur sama akun asli.
- **Pro**: masa coba 7 hari (sekali per akun) sama kode bonus pembeli template (`GMGR-XXXX`, nambah Pro 1 bulan, lamanya
  masih placeholder di DS). Pembayaran QRIS / e-wallet / VA belum dibuka.
- **Ekspor beneran**: CSV/JSON jadi file unduhan, gambar Rapor jadi PNG, laporan Pro lewat cetak → Simpan sebagai PDF.
- Yang butuh server (login dari perangkat lain, lupa kata sandi lewat email, passkey, mode berdua, pembayaran) ditandain
  jelas di layarnya dan nyala di tahap 2.

## Tahap 2: server

Semua akses data lewat `src/akun.js` (`STORE`, `akunDaftar`, `akunMasuk`, `akunKeluar`, `akunHapus`) sama `save()` / `load()`
di `src/core.js`. Pindah ke server tinggal ganti isi fungsi-fungsi itu ke API, halaman-halamannya nggak perlu diubah.

## Sistem gerak

`src/motion.css` + `src/motion.js`, ngikutin DS "Sistem gerak" (token durasi, easing pegas `linear()`, 15 pola):
halaman masuk berurutan 60ms per blok, logo masuk, tekan .97 mantul, ganti palet/tema crossfade, pill "Tersimpan",
angka jatah harian bergulir per digit, ring nutup + pop, batang tumbuh, garis tergambar, donut nyapu, perayaan lunas /
target tercapai (sekali sehari per jenis), ilustrasi ngambang, skeleton, input salah goyang, switch.
Perubahan di halaman yang sama di-diff pakai [morphdom](https://github.com/patrick-steele-idem/morphdom), jadi elemen lama
nggak dibikin ulang, transisinya jalan dan bisa diinterupsi. `prefers-reduced-motion` = semua langsung di posisi akhir.

## Struktur

| File | Isi |
| --- | --- |
| `src/index.html` | urutan CSS + JS (build ngikutin urutan ini) |
| `src/ds.css`, `palet.css`, `glass.css`, `ux.css` | token DS, 5 palet, liquid glass, aturan UX |
| `src/akun.js` | akun, sesi, tempat nyimpen data |
| `src/core.js` | format, tanggal, hitungan jatah, parser Catat |
| `src/app.js` | kerangka, router hash, event, Catat |
| `src/pages*.js` | semua halaman |
| `src/motion.*` | sistem gerak |
| `src/fonts/` | Inter (file yang sama dengan Google Fonts), disimpen sendiri |
| `build.mjs` | gabung + perkecil CSS/JS, nama file pakai hash |
