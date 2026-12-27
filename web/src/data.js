/* Gaboncosplis: kategori, brand, motif kartu, data contoh */
'use strict';

// kategori: id -> [nama, ikon, warna, grup]
const CAT = {
  makan: ['Makan & minum', 'utensils', '#E8590C', 'pokok'], belanja: ['Belanja bulanan', 'shopping-basket', '#0B8A80', 'pokok'],
  transport: ['Transport', 'train-front', '#6741D9', 'pokok'], tinggal: ['Tempat tinggal', 'house', '#9C6B3C', 'tagihan'],
  sehat: ['Kesehatan', 'heart-pulse', '#D6336C', 'pokok'], tagihan: ['Tagihan rumah', 'receipt', '#6B7280', 'tagihan'],
  pulsa: ['Pulsa & internet', 'smartphone', '#0F8BA0', 'tagihan'], langganan: ['Langganan', 'tv', '#9C36B5', 'tagihan'],
  cicilan: ['Cicilan & paylater', 'credit-card', '#4B5563', 'tagihan'], asuransi: ['Asuransi', 'shield-check', '#0C7F96', 'tagihan'],
  jajan: ['Jajan & nongkrong', 'coffee', '#8D5A3B', 'gaya'], rawat: ['Perawatan diri', 'sparkles', '#D9447E', 'gaya'],
  pribadi: ['Belanja pribadi', 'shopping-bag', '#5C940D', 'gaya'], hobi: ['Hobi & hiburan', 'gamepad-2', '#AE3EC9', 'gaya'],
  kirim: ['Kiriman keluarga', 'hand-heart', '#C2255C', 'keluarga'], anak: ['Anak & sekolah', 'baby', '#0E8F6E', 'keluarga'],
  hadiah: ['Sedekah & kondangan', 'gift', '#B45309', 'keluarga'],
  gaji: ['Gaji', 'banknote', '#2B8A3E', 'masuk'], proyek: ['Freelance', 'briefcase', '#2F855A', 'masuk'],
  bonus: ['Bonus & THR', 'party-popper', '#0F766E', 'masuk'], usaha: ['Usaha', 'store', '#3F7D20', 'masuk'],
  save: ['Tabungan', 'piggy-bank', '#D9447E', 'lain'], move: ['Pindah saldo', 'arrow-left-right', '#6B7280', 'lain'],
  talangan: ['Talangan balik', 'hand-coins', '#2B8A3E', 'lain'], penyesuaian: ['Penyesuaian', 'scale', '#6B7280', 'lain'],
};
const OUT_CATS = ['makan', 'jajan', 'transport', 'belanja', 'pribadi', 'rawat', 'hobi', 'sehat', 'pulsa', 'langganan', 'tagihan', 'tinggal', 'cicilan', 'asuransi', 'kirim', 'anak', 'hadiah'];
const IN_CATS = ['gaji', 'proyek', 'bonus', 'usaha'];
const GROUP = {
  pokok: ['Kebutuhan pokok', '#f47230'], tagihan: ['Tagihan & cicilan', '#257de0'],
  gaya: ['Gaya hidup', '#00b894'], keluarga: ['Keluarga & sosial', '#6a4ce2'],
};
const VIZ = { tagihan: '#257de0', pokok: '#f47230', gaya: '#00b894', keluarga: '#6a4ce2', tabung: '#ee7fac', sisa: '#b8b8c0' };

// kata kunci kategori buat parser Catat (dicek urut, yang pertama ketemu menang)
const CAT_WORDS = [
  ['transport', 'krl commuter kereta mrt lrt transjakarta tj busway bus angkot ojol ojek gojek goride grab grabbike grabcar gocar maxim bensin pertalite pertamax parkir tol taksi taxi bluebird'],
  ['jajan', 'kopi coffee latte boba es teh esteh jajan snack cemilan nongkrong martabak gorengan seblak mixue starbucks janji jiwa kenangan chatime roti donat'],
  ['makan', 'makan sarapan lunch dinner nasi warteg bakso mie ayam soto sate padang gofood grabfood shopeefood geprek pecel lontong bubur kfc mcd mcdonald hokben burger pizza richeese'],
  ['belanja', 'indomaret alfamart alfamidi superindo hypermart transmart sayur galon gas lpg beras minyak sabun deterjen belanja bulanan pasar'],
  ['pulsa', 'pulsa kuota paket data internet wifi indihome biznet myrepublic first media'],
  ['langganan', 'netflix spotify youtube disney vidio icloud google one canva chatgpt langganan prime'],
  ['tagihan', 'listrik pln token pdam air iuran ipl'],
  ['tinggal', 'kos kost kontrakan sewa'],
  ['sehat', 'obat apotek dokter klinik rumah sakit vitamin halodoc bpjs'],
  ['rawat', 'skincare sunscreen serum potong rambut barbershop salon facial parfum'],
  ['pribadi', 'baju celana sepatu kaos tas jam shopee tokopedia lazada tiktok shop uniqlo hp casing headset'],
  ['hobi', 'nonton bioskop cgv xxi game steam topup top-up voucher konser buku gym futsal badminton'],
  ['kirim', 'ortu orang tua mama papa ibu bapak adik kirim transfer keluarga'],
  ['hadiah', 'kondangan kado sedekah zakat infaq donasi amplop arisan'],
  ['cicilan', 'cicilan paylater spaylater kredivo akulaku'],
];
const IN_WORDS = [
  ['gaji', 'gaji gajian salary'], ['bonus', 'bonus thr insentif'],
  ['proyek', 'freelance proyek project proyekan fee honor klien client'], ['usaha', 'jualan jual dagangan usaha omzet'],
];
const IN_TRIGGERS = 'gaji gajian bonus thr dapet dapat terima nerima masuk freelance proyek project honor fee cashback refund jual jualan transferan dikasih angpao insentif';

// logo brand. v/vo = logo resmi di logos (v buat ubin warna brand, vo buat ubin putih), si = Simple Icons, t = inisial
const B = {
  netflix: { si: 'netflix', bg: '#000', fg: '#E50914' }, spotify: { si: 'spotify', bg: '#000', fg: '#1ED760' },
  youtube: { si: 'youtube', bg: '#fff', fg: '#FF0000', ln: 1 }, icloud: { si: 'icloud', bg: '#fff', fg: '#3693F3', ln: 1 },
  google: { si: 'google', bg: '#fff', fg: '#4285F4', ln: 1 }, shopee: { si: 'shopee', bg: '#EE4D2D' },
  bca: { v: 'bca', vo: 'bca_o', bg: '#0060AF' }, mandiri: { v: 'mandiri', vo: 'mandiri_o', bg: '#003D79' },
  bri: { v: 'bri', vo: 'bri_o', bg: '#00529C' }, bni: { t: 'BNI', bg: '#F15A23' }, jago: { t: 'J', bg: '#FFB000', fg: '#1a1a1a' },
  seabank: { t: 'SB', bg: '#FF6F00' }, bsi: { t: 'BSI', bg: '#00A39D' }, cimb: { t: 'CIMB', bg: '#8B0D12' }, permata: { t: 'P', bg: '#0E8A4F' },
  btn: { t: 'BTN', bg: '#0057A8' }, danamon: { t: 'D', bg: '#F28C1E' }, ocbc: { t: 'OCBC', bg: '#E30613' }, blu: { t: 'blu', bg: '#00A3E0' },
  linkaja: { t: 'LA', bg: '#E82127' }, ovo: { v: 'ovo', vo: 'ovo_o', bg: '#4C2A86' }, dana: { v: 'dana', vo: 'dana_o', bg: '#008CEB' },
  gopay: { v: 'gopay', vo: 'gopay_o', bg: '#00AED6' }, kredivo: { t: 'K', bg: '#E35A12' }, akulaku: { t: 'A', bg: '#E5243B' }, atome: { t: 'A', bg: '#1a1a1a', fg: '#F0FF5F' },
  indodana: { t: 'I', bg: '#F26B21' }, traveloka: { t: 'T', bg: '#0194F3' }, disney: { t: 'D+', bg: '#0E1B4D' }, vidio: { t: 'V', bg: '#E5004C' },
  prime: { t: 'P', bg: '#00A8E1' }, canva: { t: 'C', bg: '#00C4CC' }, adobe: { t: 'Cc', bg: '#DA1F26' }, figma: { t: 'F', bg: '#1E1E1E' }, chatgpt: { t: 'AI', bg: '#10A37F' }, pdam: { t: 'PD', bg: '#0F8BA0' }, indihome: { t: 'IH', bg: '#E42313' }, bpjs: { v: 'bpjs', vo: 'bpjs', bg: '#fff', ln: 1 },
  pln: { v: 'pln', vo: 'pln', bg: '#F7E82E' }, krl: { v: 'kai', vo: 'kai', bg: '#fff', ln: 1 }, kmt: { v: 'kai', vo: 'kai', bg: '#fff', ln: 1 },
  cash: { i: 'banknote', bg: '#2F9E44' }, kos: { i: 'house', bg: '#9C6B3C' }, seabank_t: { t: 'SB', bg: '#FF6F00' },
};
// dompet yang bisa ditambah dari daftar
const WBRANDS = [
  ['bca', 'BCA', 'bank'], ['mandiri', 'Mandiri', 'bank'], ['bri', 'BRI', 'bank'], ['bni', 'BNI', 'bank'], ['jago', 'Jago', 'bank'],
  ['seabank', 'SeaBank', 'bank'], ['bsi', 'BSI', 'bank'], ['cimb', 'CIMB Niaga', 'bank'], ['permata', 'Permata', 'bank'], ['btn', 'BTN', 'bank'],
  ['danamon', 'Danamon', 'bank'], ['ocbc', 'OCBC', 'bank'], ['blu', 'blu by BCA', 'bank'],
  ['gopay', 'GoPay', 'ewallet'], ['ovo', 'OVO', 'ewallet'], ['dana', 'DANA', 'ewallet'], ['linkaja', 'LinkAja', 'ewallet'],
  ['shopee', 'ShopeePay', 'ewallet'], ['kmt', 'KMT', 'kartu'], ['cash', 'Cash', 'tunai'],
];
const WTYPE = { bank: 'Rekening bank', ewallet: 'E-wallet', kartu: 'Kartu', tunai: 'Tunai', kredit: 'Kartu kredit', paylater: 'Paylater', lain: 'Lainnya' };
// penerbit kartu kredit (bank) dan paylater, buat form + Kartu
const CARD_BRANDS = {
  kredit: [['bca', 'BCA'], ['mandiri', 'Mandiri'], ['bri', 'BRI'], ['bni', 'BNI'], ['cimb', 'CIMB Niaga'], ['ocbc', 'OCBC'], ['danamon', 'Danamon'], ['permata', 'Permata'], ['jago', 'Jago']],
  paylater: [['shopee', 'SPayLater'], ['kredivo', 'Kredivo'], ['akulaku', 'Akulaku'], ['gopay', 'GoPayLater'], ['atome', 'Atome'], ['indodana', 'Indodana'], ['traveloka', 'Traveloka PayLater']],
};
// kata yang dibaca parser buat kartu: "bca cc", "kartu kredit", "spaylater"
const CARD_ALIAS = { kredit: 'cc kk kartu-kredit', shopee: 'spaylater spay-later', kredivo: 'kredivo', akulaku: 'akulaku', gopay: 'gopaylater gopay-later', atome: 'atome', indodana: 'indodana', traveloka: 'traveloka-paylater' };
// alias nama dompet buat parser
const W_ALIAS = {
  bsi: 'bsi', cimb: 'cimb niaga octo', permata: 'permata', btn: 'btn', danamon: 'danamon', ocbc: 'ocbc', blu: 'blu', linkaja: 'linkaja link-aja',
  bca: 'bca', mandiri: 'mandiri livin', bri: 'bri brimo', bni: 'bni', jago: 'jago', seabank: 'seabank',
  gopay: 'gopay gopey gpay go-pay', ovo: 'ovo', dana: 'dana', shopee: 'shopeepay shopee-pay spay shopee',
  kmt: 'kmt kartu krl', cash: 'cash tunai cas kes uang tunai',
};

// ===== kartu dompet: warna + motif ngikutin brand, kerangkanya Gaboncosplis =====
const _w = (op, d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${op}" stroke-width="1.4"/>`;
const MOTIF = {
  bca() {
    let s = '<circle cx="372" cy="-24" r="96" fill="#fff" opacity=".07"/><circle cx="372" cy="-24" r="64" fill="#fff" opacity=".05"/>';
    for (let i = 0; i < 6; i++) s += _w((.13 + i * .03).toFixed(2), `M-10 ${74 + i * 9} C 90 ${44 + i * 10}, 210 ${130 + i * 8}, 380 ${84 + i * 11}`);
    return s + '<path d="M-20 176 C 90 120, 200 228, 380 146 L380 240 L-20 240Z" fill="#fff" opacity=".07"/>';
  },
  gopay() {
    let s = '<circle cx="318" cy="16" r="74" fill="#fff" opacity=".13"/><circle cx="352" cy="128" r="24" fill="#fff" opacity=".14"/><circle cx="270" cy="196" r="48" fill="#fff" opacity=".08"/>' +
      '<rect x="178" y="26" width="118" height="40" rx="20" fill="#fff" opacity=".10" transform="rotate(-18 237 46)"/>';
    for (let i = 0; i < 12; i++) s += `<circle cx="${214 + (i % 4) * 14}" cy="${108 + Math.floor(i / 4) * 14}" r="2.2" fill="#fff" opacity=".35"/>`;
    return s;
  },
  shopee() {
    let s = '<g transform="translate(244 70) rotate(12)" opacity=".16" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M0 42 H112 L102 152 Q100 164 88 164 H24 Q12 164 10 152 Z"/><path d="M30 42 V32 a26 26 0 0 1 52 0 V42"/></g>';
    for (const [x, y, r, f] of [[196, 62, 30, '#FFE0D6'], [150, 64, -24, '#FFC24D'], [342, 8, 60, '#fff'], [226, 8, 16, '#FFC24D'], [96, 66, -40, '#FFE0D6']])
      s += `<rect x="${x}" y="${y}" width="12" height="4.5" rx="2.25" fill="${f}" opacity=".7" transform="rotate(${r} ${x + 6} ${y + 2})"/>`;
    return s + '<circle cx="176" cy="10" r="3" fill="#fff" opacity=".5"/><circle cx="130" cy="64" r="2.5" fill="#fff" opacity=".6"/>';
  },
  kmt() {
    // rel paling atas di y 96: kartu di-slice dari tengah, jadi di kartu lebar (laptop) masih di bawah baris judul
    const ln = (d, c, op, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    let s = ln('M-10 96 H176 Q198 96 198 118 V240', '#fff', .28) + ln('M236 240 V152 Q236 130 258 130 H380', '#FFD0D3', .36) + ln('M110 240 L160 172 Q170 158 188 158 H380', '#fff', .14);
    for (const [x, y] of [[54, 96], [122, 96], [198, 146], [236, 176], [300, 130], [350, 130], [290, 160]])
      s += `<circle cx="${x}" cy="${y}" r="5.5" fill="#C42129" stroke="#fff" stroke-width="2.4" opacity=".9"/>`;
    return s;
  },
  cash() {
    let s = '<rect x="8" y="8" width="342" height="198" rx="16" fill="none" stroke="#fff" stroke-opacity=".22" stroke-dasharray="2 5"/>';
    for (let i = 0; i < 7; i++) s += `<ellipse cx="304" cy="104" rx="${30 + i * 15}" ry="${20 + i * 11}" fill="none" stroke="#fff" stroke-opacity="${(.15 - i * .018).toFixed(3)}" stroke-width="1.3"/>`;
    return s + '<text x="196" y="204" font-family="Inter,sans-serif" font-size="118" font-weight="800" fill="#fff" opacity=".07" letter-spacing="-6">Rp</text>';
  },
  umum() {
    let s = '';
    for (let i = 0; i < 5; i++) s += `<circle cx="352" cy="-6" r="${40 + i * 26}" fill="none" stroke="#fff" stroke-opacity="${(.20 - i * .035).toFixed(3)}" stroke-width="1.4"/>`;
    for (let i = 0; i < 15; i++) s += `<circle cx="${176 + (i % 5) * 13}" cy="${104 + Math.floor(i / 5) * 13}" r="2" fill="#fff" opacity=".32"/>`;
    return s + '<path d="M-20 170 C 70 130, 170 214, 380 150 L380 240 L-20 240Z" fill="#eac6b8" opacity=".22"/><path d="M-20 196 C 90 160, 200 236, 380 184 L380 240 L-20 240Z" fill="#fff" opacity=".08"/>';
  },
};
const WC = {
  bca: ['linear-gradient(135deg,#1C80D2 0%,#0060AF 48%,#00498A 100%)', 'bca'],
  gopay: ['linear-gradient(135deg,#00B7DD 0%,#0096CB 48%,#007DB3 100%)', 'gopay'],
  shopee: ['linear-gradient(135deg,#F86842 0%,#EE4D2D 46%,#D3381A 100%)', 'shopee'],
  kmt: ['linear-gradient(135deg,#E6404A 0%,#D7262F 48%,#B31B24 100%)', 'kmt'],
  cash: ['linear-gradient(135deg,#3DA858 0%,#2B8A3E 50%,#1E6E31 100%)', 'cash'],
  mandiri: ['linear-gradient(135deg,#1A5594 0%,#003D79 55%,#002B57 100%)', 'bca'],
  bri: ['linear-gradient(135deg,#1C6DB8 0%,#00529C 55%,#003F78 100%)', 'bca'],
  bni: ['linear-gradient(135deg,#F7803F 0%,#F15A23 55%,#D2440F 100%)', 'umum'],
  jago: ['linear-gradient(135deg,#FFC640 0%,#FFB000 55%,#E59A00 100%)', 'umum'],
  seabank: ['linear-gradient(135deg,#FF8A2E 0%,#FF6F00 55%,#E05F00 100%)', 'umum'],
  bsi: ['linear-gradient(135deg,#1FB8B1 0%,#00A39D 55%,#00827D 100%)', 'umum'],
  cimb: ['linear-gradient(135deg,#B0242A 0%,#8B0D12 55%,#6A080C 100%)', 'umum'],
  permata: ['linear-gradient(135deg,#22A566 0%,#0E8A4F 55%,#0A6E3F 100%)', 'umum'],
  btn: ['linear-gradient(135deg,#1A72C2 0%,#0057A8 55%,#004387 100%)', 'bca'],
  danamon: ['linear-gradient(135deg,#F7A443 0%,#F28C1E 55%,#D6740B 100%)', 'umum'],
  ocbc: ['linear-gradient(135deg,#F0343F 0%,#E30613 55%,#BC040F 100%)', 'umum'],
  blu: ['linear-gradient(135deg,#2DB8EC 0%,#00A3E0 55%,#0086BA 100%)', 'gopay'],
  linkaja: ['linear-gradient(135deg,#F04A4F 0%,#E82127 55%,#C4161C 100%)', 'gopay'],
  ovo: ['linear-gradient(135deg,#6A45A8 0%,#4C2A86 55%,#3A1E6B 100%)', 'gopay'],
  dana: ['linear-gradient(135deg,#2EA4F2 0%,#008CEB 55%,#0074C6 100%)', 'gopay'],
};
const IMPRINT = { bca: ['bca_word', 74, 84], kmt: ['kai_w', 84, 66] };
const SWATCH = [['#1aa3b8', '#0F8BA0'], ['#1b62c8', '#0549ac'], ['#8a6cf0', '#6a4ce2'], ['#ec6a9c', '#D9447E'], ['#f89a5c', '#f47230'], ['#3DA858', '#2B8A3E'], ['#4a4a52', '#1f1f24']];

// ===== data contoh: Raka, gajian tiap tanggal 25 =====
// transaksi 6 hari terakhir, persis kayak di mockup. [hari lalu, jam, kategori, catatan, dompet, nominal]
const SAMPLE_RECENT = [
  [0, '07.40', 'transport', 'KRL', 'kmt', 6000], [0, '08.12', 'jajan', 'Kopi pagi', 'gopay', 25000],
  [1, '13.05', 'belanja', 'Indomaret', 'bca', 35000], [1, '19.30', 'makan', 'Makan malam warteg', 'cash', 22000],
  [2, '19.00', 'jajan', 'Makan bareng temen', 'shopee', 66000], [2, '21.10', 'hobi', 'Nonton bioskop', 'gopay', 55000],
  [3, '12.10', 'makan', 'Makan siang', 'gopay', 32000], [3, '18.20', 'rawat', 'Skincare', 'shopee', 67000],
  [4, '12.40', 'makan', 'Makan siang', 'gopay', 35000], [4, '19.10', 'belanja', 'Galon sama gas', 'cash', 45000],
  [5, '12.20', 'makan', 'Makan siang', 'gopay', 35000], [5, '15.30', 'jajan', 'Es teh', 'gopay', 12000], [5, '18.40', 'transport', 'Ojol pulang', 'gopay', 24000],
];
const QUICK = [['jajan', 'Kopi', 25000, 'gopay'], ['transport', 'KRL', 6000, 'kmt'], ['makan', 'Makan siang', 35000, 'gopay'], ['belanja', 'Galon', 22000, 'cash']];
const BUDGET0 = { makan: 1200000, belanja: 400000, transport: 200000, sehat: 150000, jajan: 600000, pribadi: 400000, rawat: 200000, hobi: 140000, kirim: 300000, hadiah: 200000 };
const TGT_ICONS = [['shield', '#0F8BA0', 'Dana darurat'], ['scooter', '#D9447E', 'Kendaraan'], ['plane', '#E8590C', 'Liburan'], ['smartphone', '#257de0', 'Gadget'],
  ['house', '#9C6B3C', 'Rumah'], ['heart', '#C2255C', 'Nikah'], ['graduation-cap', '#6a4ce2', 'Sekolah'], ['gift', '#B45309', 'Lainnya']];
const ASSET_KINDS = {
  simpanan: ['Simpanan', [['tabungan', 'Tabungan', 'piggy-bank', '#257de0'], ['deposito', 'Deposito', 'landmark', '#1C6FC9']]],
  investasi: ['Investasi', [['reksadana', 'Reksadana', 'chart-line', '#f47230'], ['saham', 'Saham', 'chart-candlestick', '#00a37a'], ['sbn', 'Obligasi & SBN', 'scroll-text', '#6a4ce2'],
    ['emas', 'Emas', 'gem', '#B8860B'], ['kripto', 'Kripto', 'bitcoin', '#D97706']]],
  barang: ['Barang berharga', [['kendaraan', 'Kendaraan', 'car', '#0F8BA0'], ['properti', 'Properti', 'building-2', '#9C6B3C'], ['koleksi', 'Barang koleksi', 'gem', '#D9447E']]],
  lain: ['Lainnya', [['piutang', 'Piutang', 'hand-coins', '#2B8A3E'], ['lainnya', 'Lainnya', 'package', '#6B7280']]],
};
