// Ilustrasi status (layar kosong, 404, lunas, dst). Dulu SVG datar, sekarang maskot kucing 3D dari folder ilus/.
// Kuncinya tetap sama biar pemanggil lama nggak perlu diubah.
const ILLU3 = {
  'kosong-target': 'k-bendera', 'kosong-pencarian': 'k-cari', '404-halaman-nggak-ketemu': 'k-nyasar', 'sukses-lunas': 'k-hore',
  'kosong-transaksi': 'k-hp', 'kosong-kewajiban': 'k-santai', 'izin-notifikasi': 'k-surat', 'privasi-aman': 'k-perisai', 'target-tercapai': 'k-hore',
};
// w = lebar kotak ilustrasi; maskotnya digambar sedikit lebih kecil biar ada ruang napas
function illu(name, w = 240, hias = true) {
  const n = ILLU3[name] || name; if (!ILS[n]) return '';
  const z = ILS[n], h = Math.round(w * .62), iw = Math.min(Math.round(w * .62), Math.round(h * z[0] / z[1]));
  return `<div class="gb-ill gb-ill3" style="width:${w}px;max-width:100%;margin:0 auto"${hias ? ' aria-hidden="true"' : ''}>${ilu(n, iw, { cls: 'ill-k' })}</div>`;
}
