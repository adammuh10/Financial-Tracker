# Financial Tracker Pro: Konsep

Versi tulis ulang dari dokumen "Financial Tracker Pro: Konsep Rombak Total" (17 Nov 2026). Isinya sama, cuma dirapihin biar gampang dibaca dan jadi pegangan waktu mulai bangun.

## Ringkasan

Financial Tracker Pro dirombak jadi satu sistem: semua uang yang gerak dicatat di **satu tab Catat**, Dashboard tinggal pilih bulan, dan file langsung keisi **data contoh** yang bisa dimatiin dengan satu pilihan.

- **Satu pintu input.** Pemasukan, pengeluaran, bayar tagihan, nabung, dan pindah saldo semuanya masuk tab Catat. Gak ada lagi 12 tab bulan.
- **Liat dulu, baru isi.** File dibuka udah berisi data 4 bulan milik tokoh contoh, jadi pembeli langsung kebayang hasilnya.
- **Tab lebih sedikit.** Mode Simpel nampilin 5 tab inti. Mode Lengkap nambah Kekayaan, Utang, Investasi, dan Laporan Tahunan.
- **Satu bahasa visual.** Semua tab pake komponen yang sama, dan kolom isi vs kolom otomatis selalu beda warna.
- **Ada aplikasinya (Pro).** Aplikasi di HP buat nyatet dan ngecek, datanya tetap di spreadsheet pembeli. Preview-nya ada di [`preview/index.html`](../preview/index.html).

File v1 asli gak disentuh. Rombakan cuma di file Pro.

## Kenapa dirombak

Versi sebelumnya cuma nempelin 7 tab baru ke struktur v1. Hasilnya pembeli dapet dua cara pakai sekaligus dan gak tau mulai dari mana.

| Masalah di versi sebelumnya | Yang dirasain pembeli |
| --- | --- |
| 20 tab: 12 bulan, Dashboard, Dompet, Utang, Investasi, Goals, Setup Bot, Instruksi, Free Gifts | Bingung tab mana yang diisi duluan |
| Input kepencar: pemasukan di atas tab bulan, pengeluaran di baris 40 ke bawah, pindah saldo di tab Dompet, utang di tab Utang | Harus hafal tempat nyatet tiap jenis transaksi |
| Semua tab kosong | Gak kebayang hasil akhirnya |
| Gaya visual campur (judul 30pt, header beremoji, border di semua sel) | Keliatan rame |
| Gak ada tanda sel isi vs sel otomatis | Rumus gampang ketimpa |
| Cara pakai fitur baru cuma ada di tab Setup Bot | Fitur yang dibayar gak ketemu |

## Yang dipelajari dari template yang laku

| Pola | Contoh |
| --- | --- |
| Satu tab input buat semua transaksi | [Etsy](https://www.etsy.com/listing/4467931511), [Etsy](https://www.etsy.com/listing/1803739478) |
| Data contoh realistis di semua tab | [Etsy](https://www.etsy.com/listing/4467931511) (300+ transaksi contoh), [Etsy](https://www.etsy.com/listing/4582980271) |
| Tab "Mulai di sini" dengan peta tab dan checklist | [Etsy](https://www.etsy.com/listing/4467931511), [Better Sheets](https://bettersheets.co/explained/onboarding) |
| Pindah saldo antar rekening dipisah dari pengeluaran | [Etsy](https://www.etsy.com/listing/1886538911) |
| Sedikit tab yang keliatan di awal | [Tiller](https://tiller.com/introducing-a-new-tiller-foundation-template-experience/) |

Yang kita ambil: satu tab Catat, data contoh 4 bulan, tab Mulai dengan checklist, tab yang jarang dibuka disembunyiin. Pindah saldo tetap di tab Catat sebagai jenis "Pindah", biar pintunya tetap satu.

## 5 prinsip desain

Tiap keputusan dicek ke sini. Gak lolos, dibuang.

1. **Satu pintu.** Semua uang yang gerak dicatat di satu tempat. Tab lain cuma ngebaca.
2. **Liat dulu, baru isi.** Data contoh wajib ada.
3. **Isi atau otomatis, keliatan bedanya.** Kolom isi selalu putih, kolom otomatis selalu krem dengan angka biru.
4. **Kebaca di HP.** Tanggal, Jumlah, Kategori ada di kiri. Semua yang wajib jalan tanpa menu script.
5. **Satu tab, satu pertanyaan.** Dashboard: "bulan ini gimana". Budget: "masih boleh jajan berapa". Dompet: "uangku di mana".

## Peta tab

Dari 20 tab jadi 10 yang keliatan di Mode Lengkap, atau 5 di Mode Simpel. Cuma tab Catat yang diisi tiap hari.

| # | Tab | Pertanyaan | Mode | Ngegantiin bagian v1 |
| --- | --- | --- | --- | --- |
| 1 | Mulai | Mulai dari mana? | Simpel | Instruksi |
| 2 | Dashboard | Bulan ini gimana? | Simpel | Dashboard + kotak angka di tiap tab bulan |
| 3 | Catat | Uang gerak ke mana? | Simpel | Pemasukan + Expense Tracker di 12 tab bulan, Pindah Saldo |
| 4 | Budget | Masih boleh jajan berapa? | Simpel | Kolom alokasi di 12 tab bulan |
| 5 | Dompet | Uangku di mana? | Simpel | Tab Dompet |
| 6 | Kekayaan | Kekayaanku naik atau turun? | Lengkap | Baru |
| 7 | Utang | Cicilan apa aja, sisa berapa? | Lengkap | Bagian Hutang + tab Utang |
| 8 | Investasi | Asetku nilainya berapa? | Lengkap | Tab Investasi |
| 9 | Goals | Target nabung udah sejauh apa? | Simpel/Lengkap | Financial Goals + tab Goals |
| 10 | Laporan Tahunan | Setahun ini gimana? | Lengkap | Tabel 12 bulan di Dashboard v1 |
| | Setup Bot | Gimana nyambungin bot? | Pro | Tab Setup Bot |

Disembunyiin: Pengaturan (jenis transaksi, kelompok kategori), Harga, Log Bot. Free Gifts tetap ada di paling ujung.

## Alur 5 menit pertama

Target: dalam 5 menit pembeli udah nyatet transaksi pertamanya sendiri, tanpa buka video.

1. **Menit 0:** buka file, langsung masuk tab Mulai (checklist 5 langkah + peta tab).
2. **Menit 0,5:** liat Dashboard yang udah hidup pake data contoh.
3. **Menit 1,5:** pilih "Gak pake" di kotak Data contoh. Semua angka jadi nol. Data contoh gak dihapus, cuma gak ikut dihitung.
4. **Menit 2:** isi saldo awal di tab Dompet.
5. **Menit 3:** isi budget di tab Budget.
6. **Menit 4:** catat transaksi pertama di tab Catat, aplikasi, atau bot.

Checklist di tab Mulai kecentang sendiri begitu langkahnya selesai.

## Aplikasi di HP (opsi B, rekomendasi)

Tampilan ala aplikasi dibikin pake Apps Script web app. Datanya tetap di spreadsheet pembeli, biaya kita tetap Rp0.

| | A. Spreadsheet aja | **B. Spreadsheet + aplikasi** | C. Aplikasi aja |
| --- | --- | --- | --- |
| Cara pakai | Buka tab di Google Sheets | Nyatet dan ngecek di aplikasi, laporan lengkap di spreadsheet | Semua lewat aplikasi |
| Di HP | App Google Sheets, layar sempit | Link aplikasi dipasang di layar utama kayak ikon app | Sama kayak B |
| Setup pembeli | Bikin salinan | Bikin salinan + sekali deploy (sama kayak bot) | Sama kayak B |
| Bisa diutak-atik | Penuh | Penuh di spreadsheet | Cuma yang disediain |
| Paket | Basic | Pro | Gak disaranin |

**Isi aplikasi:** Beranda (sisa uang bulan ini, jatah hari ini, saldo dompet, tren), Catat (Keluar/Masuk/Pindah/Nabung, kategori tinggal tap), Riwayat (edit dan hapus), Budget, dan Aset (kekayaan bersih, utang, investasi, goals). Semua yang ditulis aplikasi masuk ke tab Catat.

**Batasan yang harus diterima:**

- Google nambahin garis info di atas tiap web app Apps Script dan gak bisa dihapus ([Apps Script tips](https://sites.google.com/view/appsscripts/web-apps/tips-tricks)). Di HP garis ini pernah bikin halaman ke-zoom out, solusinya atur viewport ([forum](https://groups.google.com/g/google-apps-script-community/c/rs-Kwi_Rof0)).
- Tiap simpan atau ambil data butuh sekitar 400 sampai 1.500 ms ([forum](https://groups.google.com/g/google-apps-script-community/c/M0UHwkNKYUE)). Jadi semua data diambil sekali di awal, pindah layar terasa instan.
- Panel di dalam Google Sheets terbatas di app HP, jadi di HP pake link web app lewat browser ([Better Sheets](https://bettersheets.co/explained/html-service)).
- Butuh internet, belum bisa offline.
- Bot Telegram butuh akses "Siapa saja", jadi halaman aplikasi wajib dikunci: cuma kebuka kalau login pake akun Google pemilik file, cadangannya PIN.

## Kategori

Nama kategori berdasarkan kebutuhan, bukan barang, biar gak kerasa buat cewek atau cowok doang. Di bawah tiap nama ada contoh isi.

| Kelompok | Kategori bawaan |
| --- | --- |
| Kebutuhan pokok | Makan & minum, Belanja bulanan, Transport, Tempat tinggal, Kesehatan |
| Tagihan & cicilan | Tagihan rumah, Pulsa & kuota, Hiburan & langganan, Cicilan & utang, Asuransi |
| Gaya hidup | Jajan & nongkrong, Perawatan diri, Belanja pribadi, Hobi |
| Keluarga & sosial | Kiriman keluarga, Anak & sekolah, Sedekah & hadiah |
| Pemasukan | Gaji, Freelance & proyek, Usaha, Bonus & THR, Lainnya |

- 17 kategori pengeluaran + Lainnya.
- 4 kelompok tetap. Dashboard dan aturan budget bacanya dari kelompok, jadi kategori bebas diganti.
- Centang **Pakai** buat nyembunyiin kategori yang gak relevan. Catatan lamanya tetap kehitung.
- Ganti nama di tab Budget, catatan lama ikut ganti lewat script kecil (perlu dites di app HP).

## Budget penghasilan naik-turun (rilis pertama)

Di tab Budget ada pilihan **Penghasilanku: Tetap / Naik-turun**. Kalau Naik-turun:

- **Patokan** = penghasilan terkecil 3 bulan terakhir (bisa diganti ke rata-rata atau diisi sendiri).
- **Bulan ramai:** kelebihan di atas patokan disaranin masuk goal Dana penyangga sampai cukup 3 bulan patokan.
- **Bulan sepi:** kekurangan ditutup Dana penyangga dulu. Kalau masih kurang, budget Gaya hidup turun otomatis. Kebutuhan pokok, tagihan, dan cicilan gak disentuh.
- **Jatah harian** dihitung dari uang yang beneran udah masuk.

Alasannya: 9,58% angkatan kerja Indonesia per Agustus 2025 statusnya pekerja bebas ([Databoks, data BPS](https://databoks.katadata.co.id/en/employment/statistics/694a064bab023/average-freelancer-income-in-indonesia-2025)).

## Tab Kekayaan (Mode Lengkap)

Buat yang umur 30-40an. Jawab dua pertanyaan: kekayaanku naik atau turun, dan cicilanku masih sehat gak?

| Yang ditampilin | Dasarnya |
| --- | --- |
| Rasio cicilan / penghasilan, merah kalau lewat 30% | Cicilan sehat maksimal 30% penghasilan ([OCBC](https://www.ocbc.id/id/article/2026/01/06/cicilan-yang-sehat-berapa-persen-dari-gaji-ini-cara-menghitungnya)); OJK nurunin batas jadi 30% mulai 2026 ([Bisnis.com](https://finansial.bisnis.com/read/20260112/563/1943510/tahun-ini-batas-maksimal-kredit-pinjol-diperketat-jadi-30-dari-gaji)) |
| Kekayaan bersih 12 bulan + total utang yang turun | Permintaan Bima (konsumen rekaan, 36) |
| Kapan tiap utang lunas + saran bunga tertinggi dulu | [IDX Channel](https://www.idxchannel.com/milenomic/cicilan-sudah-lebih-dari-40-persen-gaji-ini-cara-keluar-dari-jerat-utang-sebelum-terlambat/all) |
| Simulasi "kalau bayar lebih Rp... per bulan" | Permintaan Bima |
| Dana darurat dalam hitungan bulan | 40% generasi sandwich gak punya dana darurat ([tirto.id](https://tirto.id/riset-generasi-sandwich-kesulitan-mencapai-tujuan-finansial-gRzA)) |
| Investasi modal vs nilai, per platform, tanda otomatis/manual | Permintaan Bima |
| Kiriman ortu sebagai kewajiban rutin | Permintaan Bima |

Bayar cicilan cukup di tab Catat (Keluar, kategori nama utangnya), sisa utang langsung berkurang. Harga saham dan valas dari Google Finance, kripto dan emas dari Indodax lewat script, update tiap jam.

## Data contoh

3 set, dipilih dari dropdown di tab Mulai. Masing-masing 4 bulan dan angkanya nyambung di semua tab, aplikasi, dan bot.

| Set | Kenapa dia | Yang dipamerin |
| --- | --- | --- |
| Karyawan: Nadia (25) | Pengguna paylater terbanyak umur 26-35, 43,9% ([Databoks](https://databoks.katadata.co.id/en/media/statistics/66b5d6e18dff3/millennials-and-gen-z-dominate-paylater-users-in-indonesia)) | Jatah jajan, budget, paylater, bot |
| Freelancer: Bayu (28) | Penghasilan gak tetap | Budget naik-turun, Dana penyangga |
| Keluarga: Sari & Raka (35, 37) | 52,9% pengguna paylater udah menikah ([Investortrust](https://investortrust.id/financial/41080/ojk-ungkap-peningkatan-pembiayaan-paylater-simak-tren-penggunaannya-berikut-ini)) | Kekayaan, utang per kartu, investasi |

Mahasiswa diganti Freelancer karena kemauan bayarnya paling kecil dan kebutuhannya udah ketutup set Karyawan.

**Isi set Karyawan (Nadia):** ~100 transaksi (gaji Rp6.500.000 tiap tanggal 25, freelance 1-2 kali sebulan, kos Rp1.200.000, cicilan motor, top up e-wallet), budget 14 kategori, 5 dompet (Cash, BCA, Jago, GoPay, ShopeePay), utang kredit motor Rp1.050.000 x 24 + SPayLater 3 x Rp250.000, investasi emas 3 gram, reksadana pasar uang, 2 lot BBCA, sedikit BTC, goals Dana darurat Rp20 jt, Liburan Bali Rp6 jt, Laptop baru Rp15 jt.

Tiap baris contoh punya tanda tersembunyi nama set-nya, jadi bisa dimatiin atau dihapus tanpa ngerusak rumus.

## Fitur tambahan rilis pertama

- **Tagihan rutin + pengingat.** Bot ngingetin H-2, ada tombol "Udah bayar".
- **Mode berdua.** Bot nerima 2 akun Telegram, kolom "Dicatat oleh" keisi otomatis.
- **Rekap kartu kredit:** tagihan, pembayaran minimum, perkiraan bunga.
- **Template goal:** Dana darurat, Dana penyangga, Dana pendidikan anak, Dana pensiun.
- **Ringkasan bulanan lewat bot** tiap tanggal 1.

Rilis berikutnya: utang-piutang ke temen, laporan PDF, mata uang asing. Sengaja gak dibikin: sinkron otomatis ke rekening bank dan bot WhatsApp (dua-duanya berbayar).

## Bot Telegram (Pro)

Nama bot: **Financial Tracker by gamagerplis** (bukan "Duitku Bot", karena Duitku itu nama payment gateway). Bot ditulis ulang supaya nulis ke tab Catat; parser pesan yang udah lolos 28 tes tetap dipake.

- Chat biasa: `makan bakso 25rb gopay`
- Foto struk dibaca Gemini pake API key pembeli sendiri, gak lewat server gamagerplis, ada tombol konfirmasi.
- `/saldo`, `/utang`, `/aset`, `/batal`, pengingat jam 20.00.

## Design system

Satu warna, satu arti, sama di spreadsheet dan aplikasi.

| Token | Hex | Dipake buat |
| --- | --- | --- |
| Biru brand | `#0549AC` | Pita judul, header tabel, tombol, angka hasil hitungan |
| Krem | `#FAF6ED` | Kolom otomatis, kartu angka |
| Peach | `#EAC6B8` | Garis kartu, aksen kecil |
| Putih | `#FFFFFF` | Kolom yang diisi pembeli |
| Teks utama | `#1F2937` | Isi tabel |
| Teks samar | `#6B7280` | Kalimat bantuan |
| Garis | `#ECE6DC` | Garis antar baris |
| Aman / Masuk | `#1E8E3E` di `#E3F4E8` | Budget < 80%, chip Masuk |
| Hampir habis | `#B26A00` di `#FDF1DC` | Budget 80-100% |
| Lewat / Keluar | `#B3261E` di `#FCE8E6` | Budget lewat, angka minus |
| Pindah | `#4B5563` di `#EEF0F3` | Chip Pindah |

- **Huruf:** Poppins (judul, angka, isi) + Lexend (label, header tabel). Lora dihapus.
- **Komponen:** pita judul biru 56 px, kartu angka (maks 4 sebaris), tabel header biru tanpa border vertikal, chip berwarna, bar progres.
- **Ikon:** [Lucide](https://lucide.dev/license) (lisensi ISC). Di spreadsheet lewat `IMAGE()`, perlu dites di app HP.
- **Dibuang dari v1:** emoji di header, judul kotak 30pt, border di semua sel, tulisan kapital semua, warna tab beda-beda.

## Batasan teknis spreadsheet

- Menu script dan gambar-tombol gak jalan di app Sheets HP ([SO](https://kaweah.freedombox.rocks/kiwix/content/stackoverflow.com_en_all_2023-11/questions/72277709/app-script-not-showing-menu-items-using-the-sheets-app-on-ipad), [SO](https://kaweah.freedombox.rocks/kiwix/content/stackoverflow.com_en_all_2023-11/questions/61552274/assigned-script-to-a-multiple-drawings-does-not-run-on-phone-sheets-app)). Jadi data contoh dimatiin lewat dropdown, bukan tombol.
- Dropdown dan centang jalan di HP ([TechRepublic](https://www.techrepublic.com/fr/article/how-to-create-a-drop-down-list-in-google-sheets/), [The Bricks](https://thebricks.com/resources/how-to-add-checkbox-in-google-sheets-iphone)).
- Satu tab Catat bisa lintas tahun, jadi gak perlu file baru tiap tahun.
- Semua hitungan pake `SUMIFS` dari tab Catat, kapasitas 5.000 baris (~4 tahun).

## Urutan kerja

1. Spreadsheet (tab Catat, Dashboard, Budget, Dompet, lalu Mode Lengkap)
2. Aplikasi Apps Script (dimulai dari preview di `preview/`)
3. Bot Telegram

## Yang masih perlu diputusin

- [ ] Model input: satu tab Catat (rekomendasi) atau tetap 12 tab bulan
- [ ] Tampilan: A, B (rekomendasi), atau C
- [ ] Arah desain mockup dan preview aplikasi: oke, atau bagian mana yang diubah
- [ ] Data contoh Karyawan, Freelancer, Keluarga + 17 kategori
- [ ] Paket: Basic = spreadsheet, Pro = spreadsheet + aplikasi + bot
- [ ] Harga (masukan konsumen rekaan: Basic Rp49-69 ribu, Pro Rp99-200 ribu)
- [ ] 5 fitur tambahan rilis pertama
- [ ] Budget naik-turun ikut rilis pertama
