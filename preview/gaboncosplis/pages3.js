/* Gaboncosplis prototype: halaman publik (landing, daftar/masuk, privasi, syarat), halaman 404, onboarding */
'use strict';

// ============ kerangka situs publik ============
let AUTH_TAB = 'daftar';   // tab yang kebuka di #masuk
let AF = {};               // isian form daftar/masuk, biar nggak ilang pas buka syarat/privasi terus balik
const phd = (t) => `<span class="phd">[${t}]</span>`;
const WHO = { raka: ['#6741D9', 'Lajang, punya paylater'], dinda: ['#C2255C', 'Nanggung ortu'], sekar: ['#0F8BA0', 'Freelancer'], fajar: ['#E8590C', 'Udah berkeluarga'] };

function webNav() {
  return `<header class="wn"><div class="wrap-w wn-in"><a class="wn-logo" href="#landing" data-act="lpTo" data-to="top" aria-label="Gaboncosplis, ke halaman utama">${G(36)}<b>Gaboncosplis</b></a>`
    + `<nav class="wn-links" aria-label="Menu situs"><a class="hide-s" href="#landing" data-act="lpTo" data-to="fitur">Fitur</a><a class="hide-s" href="#landing" data-act="lpTo" data-to="harga">Harga</a><a href="#masuk" data-act="auth" data-tab="masuk">Masuk</a></nav>`
    + `<a class="btn p sm wn-cta" href="#masuk" data-act="auth" data-tab="daftar">Mulai gratis</a></div></header>`;
}
function webFoot() {
  const col = (t, links) => `<div class="wf-col"><h4>${t}</h4>${links}</div>`;
  return `<footer class="wf"><div class="wrap-w"><div class="wf-in">`
    + `<div class="wf-brand"><a class="wn-logo" href="#landing" data-act="lpTo" data-to="top">${G(36)}<b>Gaboncosplis</b></a><p>Tiap hari tau aman jajan berapa. Website keuangan buat yang kerja di Jakarta.</p></div>`
    + col('Produk', `<a href="#landing" data-act="lpTo" data-to="cara">Cara kerjanya</a><a href="#landing" data-act="lpTo" data-to="fitur">Fitur</a><a href="#landing" data-act="lpTo" data-to="harga">Harga</a><a href="#landing" data-act="lpTo" data-to="faq">Tanya jawab</a>`)
    + col('Akun', `<a href="#masuk" data-act="auth" data-tab="daftar">Daftar gratis</a><a href="#masuk" data-act="auth" data-tab="masuk">Masuk</a>`)
    + col('Legal', `<a href="#privasi">Kebijakan privasi</a><a href="#syarat">Syarat &amp; ketentuan</a><span class="wf-mail">${ic('mail', 15, 2)}${phd('EMAIL KONTAK')}</span>`)
    + `</div><div class="wf-bot"><span>© 2026 Gaboncosplis</span><span class="row" style="gap:16px"><a href="#privasi">Privasi</a><a href="#syarat">Syarat</a></span></div></div></footer>`;
}
// link di dalam halaman (hash dipakai router, jadi scroll-nya manual)
ACT.lpTo = (el) => {
  const id = el.dataset.to;
  const run = () => { const t = id === 'top' ? null : document.getElementById('lp-' + id); window.scrollTo({ top: t ? t.getBoundingClientRect().top + window.scrollY - 76 : 0, behavior: 'smooth' }); };
  if (ROUTE.name !== 'landing') { go('landing'); setTimeout(run, 120); } else run();
};
ACT.auth = (el) => { AUTH_TAB = el.dataset.tab === 'masuk' ? 'masuk' : 'daftar'; if (ROUTE.name === 'masuk') { delete UI['m.err']; delete UI['m.msg']; return 'render'; } go('masuk'); };
// data contoh: dipakai di landing sama langkah 1 onboarding
ACT.obDemo = (el) => { const who = el.dataset.who, th = S.theme; S = sample(who); S.onboarded = true; S.theme = th; save(); go('beranda'); toast(`Ini data contoh punya ${PERSONA[who].name}. Coba catat sesuatu`); };

// ============ landing ============
function lpBars(vals, hi, J, W_ = 230, H = 74, cols) {
  const n = vals.length, step = W_ / n, bw = step * .62, mx = Math.max(...vals, J || 0) * 1.08, Y = (v) => H - v / mx * H;
  let s = vals.map((v, i) => `<rect x="${(i * step + (step - bw) / 2).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(H - Y(v)).toFixed(1)}" rx="3" fill="${cols ? cols(v, i) : i === hi ? 'var(--brand)' : v > J ? 'var(--critical)' : 'color-mix(in srgb,var(--ink-3) 45%,var(--surface))'}"/>`).join('');
  if (J) s += `<line x1="0" x2="${W_}" y1="${Y(J).toFixed(1)}" y2="${Y(J).toFixed(1)}" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="4 4"/>`;
  return `<svg viewBox="0 0 ${W_} ${H}" width="100%" height="${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}
function lpArt() {
  const st = (l, v) => `<div><p>${l}</p><b class="num">${v}</b></div>`;
  return `<div class="lp-stage"><span class="hide-s">${orn.coin('right:-14px;top:72px', 58, -14, true)}${orn.coin('left:8px;bottom:150px', 34, 12, true)}</span>`
    + `<div class="lp-jc" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 200)}${orn.rings('right:-70px;top:-80px', 230)}${orn.spark('right:110px;top:22px', 12, '#faf6ed', .9)}`
    + `<div class="lp-jc-top"><div><p class="lb">Aman jajan hari ini</p><p class="lp-jc-big num">Rp50.500</p><p class="sb">Kepake Rp31.000 dari jatah Rp81.500. Kewajiban udah dikunci.</p></div>${ring(.62, '62%', 'sisa', 84)}</div>`
    + `<div class="lp-jc-st">${st('Gajian', '10 hari lagi')}${st('Bisa dipakai', 'Rp815rb')}${st('Dikunci', 'Rp1,28jt')}</div></div>`
    + `<div class="lp-chip lp-c1"><div class="lp-type">${ic('pencil-line', 15, 2.2)}<code>kopi 25rb gopay</code><i class="kk">Enter</i></div><div class="row" style="gap:10px">${tile('jajan', 36)}<div style="flex:1"><b>Kopi</b><p class="cap">Jajan · GoPay</p></div><b class="num out">-Rp25.000</b></div></div>`
    + `<div class="lp-chip lp-c2"><div class="row" style="gap:10px">${logo('shopee', 36)}<div style="flex:1"><b>SPayLater</b><p class="cap">Besok · cicilan HP</p></div><div style="display:grid;justify-items:end;gap:4px"><b class="num">Rp450.000</b>${badge('Dikunci', 'ok', 'lock')}</div></div></div>`
    + `<div class="lp-chip lp-c3">${ic('trending-up', 16, 2.4)}<span>Hemat hari ini, besok jatahnya naik</span></div></div>`;
}
function lpFeat() {
  const row = (lead, t, s, v) => `<div class="row" style="gap:10px">${lead}<div style="flex:1"><b>${t}</b>${s ? `<p class="cap">${s}</p>` : ''}</div>${v}</div>`;
  const leg = (c, t) => `<span class="row" style="gap:6px"><span class="dot" style="--c:${c}"></span>${t}</span>`;
  const chip = (i, t) => `<span class="lp-tag">${ic(i, 15, 2.2)}${t}</span>`;
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  return [
    ['split', '#0E8F6E', 'Bagi-bagi uang nyasar', 'Dapet THR, bonus, atau proyek dadakan? Langsung kebagi buat lunasin cicilan, nambah cadangan, sama uang bebas yang nggak ganggu jatah harian. Nggak abis gitu aja.',
      row(tile('bonus', 34), 'Bonus', 'Masuk ke BCA', '<b class="num in">+Rp2.000.000</b>')
      + '<div class="lp-split"><i style="flex:5;background:#0F8BA0"></i><i style="flex:3;background:#E8590C"></i><i style="flex:2;background:#D9447E"></i></div>'
      + `<div class="lp-leg cap">${leg('#0F8BA0', 'Lunasin Rp1jt')}${leg('#E8590C', 'Cadangan Rp600rb')}${leg('#D9447E', 'Bebas Rp400rb')}</div>`],
    ['scale', '#6741D9', 'Cek dulu sebelum keputusan besar', 'Mau nyicil HP, resign, pindah kos, nikah, atau punya anak? Liat dulu efeknya ke jatah harian sama tabunganmu.',
      `<div class="lp-tags">${chip('smartphone', 'Nyicil HP')}${chip('briefcase', 'Resign')}${chip('house', 'Pindah kos')}${chip('baby', 'Nikah &amp; punya anak')}</div>`
      + `<p class="lp-res">${ic('arrow-right', 15, 2.4)}<span>Nyicil Rp450rb x 12: jatah harian jadi <b class="num">Rp66,5rb</b></span></p>`],
    ['calendar-days', '#E8590C', 'Kalender pengeluaran musiman', 'Lebaran, tahun ajaran baru, sampai liburan akhir tahun kebaca dari jauh. Nyicil nabungnya bisa dari sekarang.',
      `<div class="lp-mon">${lpBars([40, 36, 92, 44, 40, 42, 84, 40, 38, 42, 50, 96], -1, 0, 240, 58, (v) => v > 80 ? '#E8590C' : 'color-mix(in srgb,var(--ink-3) 35%,var(--surface))')}<div class="lp-mon-l">${months.map((m) => `<span>${m}</span>`).join('')}</div></div>`
      + `<div class="lp-tags">${chip('moon-star', 'Lebaran')}${chip('school', 'Masuk sekolah')}${chip('plane', 'Akhir tahun')}</div>`],
    ['clock', '#257de0', 'Setara jam kerja', 'Harga barang diterjemahin ke jam kerja kamu, biar kerasa dulu sebelum checkout.',
      row(tile('pribadi', 34, 'footprints'), 'Sepatu lari', 'Rp899.000', `<span class="lp-jam">${ic('clock', 14, 2.2)}≈ 21 jam kerja</span>`)
      + row(tile('jajan', 34), 'Kopi susu', 'Rp35.000', `<span class="lp-jam">${ic('clock', 14, 2.2)}≈ 50 menit kerja</span>`)
      + '<p class="cap lp-tot">Contoh buat gaji Rp7,5jt sebulan. Bisa dimatiin kalau nggak suka.</p>'],
    ['radar', '#9C36B5', 'Detektor langganan bocor', 'Langganan yang diem-diem kepotong tiap bulan dikumpulin jadi satu, lengkap sama totalnya setahun.',
      row(logo('youtube', 30), 'YouTube Premium', '', '<span class="num cap">Rp59rb</span>') + row(logo('icloud', 30), 'iCloud 50GB', '', '<span class="num cap">Rp15rb</span>') + row(itile('dumbbell', '#9C36B5', 30), 'Gym', '', '<span class="num cap">Rp299rb</span>')
      + `<div class="between lp-tot"><span class="cap">Total sebulan</span><b class="num">Rp373rb</b></div><div class="between" style="margin-top:-4px"><span class="cap">Setahun</span><b class="num">${rb(373000 * 12)}</b></div>`],
    ['badge-percent', '#C2255C', 'Biaya asli paylater &amp; cicilan 0%', 'Biaya layanan, bunga, sama dendanya dihitung jadi satu angka. Biar ketauan cicilan 0% beneran 0% atau nggak.',
      row(logo('shopee', 34), 'Cicilan HP', 'Rp450.000 x 12 bulan', '<span class="badge n">Promo 0%</span>')
      + `<div class="between lp-tot"><span class="cap">Harga HP</span><b class="num">Rp4.500.000</b></div><div class="between"><span class="cap">Total dicicil</span><b class="num">Rp5.400.000</b></div>`
      + `<div class="between lp-tot"><span class="cap">Biaya aslinya</span><b class="num warn">+Rp900.000 (20%)</b></div>`, true],
  ].map(([i, c, t, d, vis, pro]) => `<article class="lp-f" style="--c:${c}"><span class="lp-f-bg" aria-hidden="true">${ic(i, 120, 1.4)}</span><div class="row" style="gap:12px;position:relative">${stile(i, c, 44)}${pro ? '<span class="badge pro" style="margin-left:auto">Pro</span>' : ''}</div>`
    + `<h3>${t}</h3><p class="lp-f-d">${d}</p><div class="lp-mini">${vis}</div></article>`).join('');
}
PAGES.landing = () => {
  const chk = (t) => `<span>${ic('circle-check', 17, 2.2)}${t}</span>`;
  const cta = (t, cls = 'p') => `<a class="btn ${cls}" href="#masuk" data-act="auth" data-tab="daftar">${t}${ic('arrow-right', 18, 2.4)}</a>`;
  const head = (id, kick, h, sub, center) => `<div class="lp-head${center ? ' c' : ''}"><p class="lp-kick">${kick}</p><h2 class="lp-h2">${h}</h2>${sub ? `<p class="lp-sub">${sub}</p>` : ''}</div>`;
  const hero = `<section class="lp-hero" id="lp-top"><span class="lp-hero-bg" aria-hidden="true"></span><div class="wrap-w lp-hero-in">`
    + `<div class="lp-copy"><span class="lp-eye"><span class="lp-eye-i">${ic('sparkles', 13, 2.2)}</span>Atur uang harian tanpa nebak-nebak</span>`
    + `<h1 class="lp-h1">Tiap hari tau <em>aman jajan</em> berapa.</h1>`
    + `<p class="lp-lead">Catat sekalimat kayak "kopi 25rb gopay". Cicilan, tagihan, sama kiriman ortu dikunci duluan, sisanya dibagi rata sampai gajian.</p>`
    + `<div class="lp-cta">${cta('Mulai gratis')}<a class="btn s" href="#landing" data-act="lpTo" data-to="cara">Liat cara kerjanya</a></div>`
    + `<div class="lp-trust">${chk('Gratis buat kebutuhan harian')}${chk('Tanpa iklan')}${chk('Nggak nyambung ke rekening bank')}</div></div>`
    + `<div class="lp-art">${lpArt()}</div></div></section>`;
  // cara kerja
  const mrow = (lead, t, s, v) => `<div class="row" style="gap:10px">${lead}<div style="flex:1;min-width:0"><b>${t}</b><p class="cap">${s}</p></div>${v}</div>`;
  const lock = (a) => `<span class="row num" style="gap:6px;font-weight:600">${a}${ic('lock', 14, 2.4, ' style="color:var(--positive)"')}</span>`;
  const steps = [
    ['Catat sekalimat', 'Ketik kayak lagi ngechat. Banyak sekaligus juga bisa, tinggal pisahin pakai koma.',
      `<div class="lp-type">${ic('pencil-line', 15, 2.2)}<code>kopi 25rb gopay, krl 6rb</code></div>` + mrow(tile('jajan', 34), 'Kopi', 'Jajan · GoPay', '<b class="num out">-Rp25.000</b>') + mrow(logo('krl', 34), 'KRL', 'Transport · KMT', '<b class="num out">-Rp6.000</b>')],
    ['Kewajiban dikunci duluan', 'Kos, cicilan, paylater, tagihan, sampai kiriman ortu disisihin dulu sebelum jatah dihitung.',
      mrow(logo('kos', 34), 'Kos', 'Tiap tanggal 1', lock('Rp1,8jt')) + mrow(logo('shopee', 34), 'SPayLater', 'Besok', lock('Rp450rb')) + mrow(logo('bpjs', 34), 'BPJS Kesehatan', 'Tiap tanggal 10', lock('Rp100rb'))],
    ['Sisanya dibagi rata sampai gajian', 'Tiap pagi dihitung ulang. Hari ini hemat, besok jatahnya naik dikit.',
      `<div class="lp-eq"><div><p class="cap">Bisa dipakai</p><b class="num">Rp815rb</b></div><span>:</span><div><p class="cap">Sampai gajian</p><b class="num">10 hari</b></div><span>=</span><div class="res"><p class="cap">Sehari</p><b class="num">Rp81,5rb</b></div></div>`
      + lpBars([62, 74, 104, 55, 48, 126, 70, 58, 66, 31], 9, 81.5, 260, 64)],
  ];
  const cara = `<section class="lp-sec" id="lp-cara"><div class="wrap-w">${head('cara', 'Cara kerjanya', 'Dari gajian ke gajian, jatahmu kebaca tiap pagi.', 'Nggak perlu bikin tabel atau nyambungin rekening. Cukup catat, sisanya Gaboncosplis yang ngitung.')}`
    + `<div class="lp-steps">${steps.map(([t, d, v], i) => `<article class="lp-step"><span class="lp-num">${i + 1}</span><h3>${t}</h3><p>${d}</p><div class="lp-mini">${v}</div></article>`).join('')}</div></div></section>`;
  const fitur = `<section class="lp-sec alt" id="lp-fitur"><div class="wrap-w">${head('fitur', 'Fitur khas', 'Yang nggak ada di catatan keuangan biasa.', 'Enam hal kecil yang bikin keputusan soal uang jadi lebih enteng.')}<div class="lp-feat">${lpFeat()}</div></div></section>`;
  const who = `<section class="lp-sec lp-blue" id="lp-buat" style="background:${BLUE}">${orn.dots('right:0;top:0', 420, 360)}${orn.rings('right:-120px;top:-140px', 420)}<span class="hide-s">${orn.spark('left:7%;top:72px', 16, '#eac6b8')}${orn.squiggle('left:5%;bottom:48px', 120, '#eac6b8', .7)}</span>`
    + `<div class="wrap-w" style="position:relative">${head('buat', 'Buat siapa', 'Situasinya beda-beda, jatahnya tetap kebaca.', 'Pas daftar kamu jawab tiga pertanyaan singkat. Isi dan saran nyesuaiin situasimu, bentuk aplikasinya tetap sama.')}`
    + `<div class="lp-who">${[['raka', 'SPayLater sama Kredivo dikunci duluan. Jatah jajanmu tetap jelas, nggak kepotong cicilan diem-diem.'], ['dinda', 'Kiriman buat ortu masuk kewajiban. Nggak kelupaan, nggak ganggu jatah harian.'], ['sekar', 'Bayaran klien nggak tentu? Jatah dihitung dari uang yang udah masuk, bukan dari tebakan.'], ['fajar', 'Jatah belanja buat sekeluarga. Daycare sama BPJS keluarga aman dikunci duluan.']]
      .map(([k, t]) => `<article class="lp-p"><div class="row" style="gap:12px"><span class="lp-av" style="--c:${WHO[k][0]}">${PERSONA[k].name[0]}</span><div><b>${PERSONA[k].name}</b><p>${WHO[k][1]}</p></div></div><p class="lp-p-t">${t}</p><button type="button" class="lp-p-a" data-act="obDemo" data-who="${k}">Liat contoh ${PERSONA[k].name}${ic('arrow-right', 15, 2.4)}</button></article>`).join('')}</div></div></section>`;
  const li = (t, c) => `<li>${ic('check', 17, 2.6, c ? ` style="color:${c}"` : '')}<span>${t}</span></li>`;
  const harga = `<section class="lp-sec" id="lp-harga"><div class="wrap-w">${head('harga', 'Harga', 'Gratis buat sehari-hari. Pro kalau mau lebih.', 'Paket Gratis udah lengkap buat kebutuhan harian. Pro buat yang mau ngitung keputusan besar sama ngatur bareng pasangan.', true)}<div class="lp-price">`
    + `<article class="lp-plan"><div><p class="lp-pn">Gratis</p><p class="lp-amt num">Rp0</p><p class="cap">Buat kebutuhan harian</p></div>${cta('Mulai gratis', 's')}<ul class="lp-list">${['Catat sekalimat, banyak sekaligus juga bisa', 'Jatah aman harian sampai gajian', 'Sampai 5 dompet dan 5 kewajiban', '1 target tabungan', 'Budget per kategori', 'Pengingat sebelum jatuh tempo', 'Ekspor CSV kapan aja', 'Tanpa iklan'].map((t) => li(t, 'var(--positive)')).join('')}</ul></article>`
    + `<article class="lp-plan pro" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 260, 220)}${orn.coin('right:24px;top:22px', 52, -14)}${orn.coin('right:84px;top:16px', 26, 12, true)}`
    + `<div style="position:relative"><p class="lp-pn">Pro <span class="badge pro">Coba 7 hari</span></p><p class="lp-amt num">Rp25.000<small>/bulan</small></p><p class="lp-pro-s">atau Rp199.000 setahun, sekitar Rp16.600 sebulan</p></div>`
    + `<div style="position:relative;display:grid;gap:8px"><a class="btn" href="#masuk" data-act="auth" data-tab="daftar" style="background:#fff;color:var(--brand)">Coba Pro 7 hari${ic('arrow-right', 18, 2.4)}</a><p class="lp-pro-s" style="text-align:center">Tanpa kartu. Abis 7 hari otomatis balik ke Gratis.</p></div>`
    + `<ul class="lp-list" style="position:relative"><li class="lp-li-h">Semua yang ada di Gratis, plus:</li>${['Semua Cek keputusan besar, tanpa batas', 'Biaya asli paylater', 'Simulasi pelunasan', 'Target tanpa batas', 'Aset &amp; kekayaan bersih', 'Budget naik-turun buat freelancer', 'Mode berdua', 'Tabungan musiman otomatis', 'Tren 12 bulan &amp; unduh PDF'].map((t) => li(t, '#eac6b8')).join('')}</ul></article></div></div></section>`;
  const FAQ = [
    ['Datanya disimpen di mana?', 'Di server Gaboncosplis, jadi catatanmu bisa dibuka dari HP sama laptop. Penyedia hosting dan lokasi servernya ditulis lengkap di <a class="brand" href="#privasi">Kebijakan privasi</a>.'],
    ['Aman nggak?', 'Gaboncosplis nggak nyambung ke rekening bank dan nggak pernah minta PIN atau password bank. Semua angka kamu sendiri yang nyatet, jadi nggak ada yang bisa mindahin uangmu dari sini. Data keuangan juga termasuk data pribadi yang bersifat spesifik menurut UU Pelindungan Data Pribadi, jadi penanganannya lebih ketat.'],
    ['Datanya bisa dibawa keluar?', 'Bisa. Ekspor CSV gratis kapan aja, tinggal buka di Excel atau Google Sheets. Mau berhenti? Akun sama datanya bisa kamu hapus sendiri dari menu Akun.'],
    ['Bedanya sama aplikasi bank apa?', 'Aplikasi bank cuma nunjukin saldo di bank itu. Gaboncosplis ngumpulin semua dompet (bank, e-wallet, sampai cash), ngunci cicilan sama tagihan duluan, terus ngasih tau aman jajan berapa hari ini sampai gajian.'],
    ['Pemasukanku nggak tentu, bisa pakai?', 'Bisa. Buat freelancer, periodenya ikut bulan kalender dan jatahnya dihitung dari uang yang udah masuk aja. Bayaran yang belum cair nggak ikut dihitung.'],
  ];
  const faq = `<section class="lp-sec alt" id="lp-faq"><div class="wrap-w">${head('faq', 'Tanya jawab', 'Yang sering ditanyain.', '', true)}<div class="lp-faq">`
    + FAQ.map(([q, a], i) => `<details class="lp-q"${i === 0 ? ' open' : ''}><summary>${q}${ic('chevron-down', 20, 2.2)}</summary><div>${a}</div></details>`).join('') + '</div></div></section>';
  const band = `<section class="lp-sec lp-end"><div class="wrap-w"><div class="lp-band" style="background:${BLUE_CARD}">`
    + `<span class="lp-band-orn" aria-hidden="true">${orn.dots('right:0;top:0', 520, 340)}${orn.rings('right:-90px;top:-110px', 340)}${orn.spark('left:44%;top:30px', 14, '#eac6b8')}${orn.spark('right:34px;bottom:36px', 10, '#faf6ed', .8)}${orn.squiggle('left:56px;bottom:28px', 96, '#eac6b8', .55)}</span>`
    + `<div class="lp-band-l"><span class="lp-band-eb">${ic('sparkles', 14, 2.2)}Mulai dari gajian ini</span><h2>Gajian berikutnya, kamu udah tau aman jajan berapa.</h2><p>Daftar cuma semenit. Pro bisa dicoba 7 hari, tanpa kartu.</p>`
    + `<div class="lp-band-cta"><a class="btn" href="#masuk" data-act="auth" data-tab="daftar" style="background:#fff;color:var(--brand)">Mulai gratis${ic('arrow-right', 18, 2.4)}</a><a class="btn lp-band-g" href="#landing" data-act="lpTo" data-to="harga">Liat harga</a></div>`
    + `<ul class="lp-band-ck">${['Tanpa iklan', 'Nggak nyambung ke bank', 'Ekspor CSV gratis'].map((t) => `<li>${ic('circle-check', 16, 2.2)}${t}</li>`).join('')}</ul></div>`
    + `<div class="lp-band-r" aria-hidden="true">${orn.coin('left:-20px;bottom:46px', 38, 14)}`
    + `<div class="lp-bw" style="${GLASS}"><div class="between"><span class="lp-bw-k">Aman jajan hari ini</span><span class="lp-bw-pill">${ic('calendar', 12, 2.4)}Gajian 10 hari lagi</span></div><b class="num lp-bw-v">Rp81.500</b>`
    + `<div class="lp-bw-bar"><i style="width:62%"></i></div><div class="lp-bw-st"><span><em>Kepake</em><b class="num">Rp31rb</b></span><span><em>Bisa dipakai</em><b class="num">Rp815rb</b></span><span><em>Dikunci</em><b class="num">Rp1,28jt</b></span></div></div>`
    + `<div class="lp-bw-c lp-bw-c1">${logo('shopee', 32)}<div style="flex:1;min-width:0"><b>Cicilan HP</b><p class="cap">Besok · Rp450.000</p></div>${badge('Dikunci', 'ok', 'lock')}</div>`
    + `<div class="lp-bw-c lp-bw-c2">${tile('jajan', 30)}<div style="flex:1;min-width:0"><b>Kopi</b><p class="cap">GoPay · barusan</p></div><b class="num out">-Rp25.000</b></div>${orn.coin('right:-14px;top:-20px', 56, -14, true)}</div>`
    + `</div></div></section>`;
  return `<div class="lp">${webNav()}<main>${hero}${cara}${fitur}${who}${harga}${faq}${band}</main>${webFoot()}</div>`;
};

// ============ daftar / masuk ============
const GLOGO = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const okEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
function auKeep() { AF = {}; Object.keys(UI).forEach((k) => { if (k.startsWith('m.') && k !== 'm.err' && k !== 'm.msg' && k !== 'm.pw') AF[k] = UI[k]; }); }
PAGES.masuk = () => {
  if (!Object.keys(UI).some((k) => k.startsWith('m.'))) Object.assign(UI, AF);
  const d = AUTH_TAB === 'daftar', err = val('m.err'), msg = val('m.msg');
  const tab = (k, t) => `<button type="button" class="${AUTH_TAB === k ? 'on' : ''}" data-act="auth" data-tab="${k}" aria-pressed="${AUTH_TAB === k}">${t}</button>`;
  const inp = (k, type, ph, label, icon, ac) => `<label class="inp au-in${err === k ? ' bad' : ''}">${ic(icon, 18, 2, ' style="color:var(--ink-3)"')}<input class="fi" type="${type}" data-in="${k}" data-enter="${d ? 'auDaftar' : 'auMasuk'}" value="${esc(val(k))}" placeholder="${ph}" aria-label="${label}" autocomplete="${ac}"${err === k ? ' aria-invalid="true"' : ''}></label>`;
  const ck = (k, inner, bad) => `<label class="gb-check au-ck${bad ? ' bad' : ''}"><input type="checkbox" data-act="set" data-k="${k}"${val(k, false) ? ' checked' : ''}><span>${inner}</span></label>`;
  const fields = d
    ? fld('Nama panggilan', inp('m.name', 'text', 'misal: Raka', 'Nama panggilan', 'user-round', 'given-name')) + fld('Email', inp('m.email', 'email', 'nama@email.com', 'Email', 'mail', 'email'))
    : fld('Email', inp('m.email', 'email', 'nama@email.com', 'Email', 'mail', 'email'))
      + `<div style="display:grid;gap:8px"><span class="between"><span class="lbl" style="margin:0">Kata sandi</span><button type="button" class="au-link" data-act="auForgot">Lupa kata sandi?</button></span>${inp('m.pw', val('m.show') ? 'text' : 'password', 'Kata sandimu', 'Kata sandi', 'lock', 'current-password').replace('</label>', `<button type="button" class="au-eye" data-act="setr" data-k="m.show" data-v="${val('m.show') ? '' : '1'}" aria-label="${val('m.show') ? 'Sembunyiin' : 'Liat'} kata sandi">${ic(val('m.show') ? 'eye-off' : 'eye', 18, 2)}</button></label>`)}</div>`;
  const consent = d ? `<div class="au-cks">${ck('m.ok', 'Aku setuju sama <a class="brand" href="#syarat">Syarat &amp; ketentuan</a> dan <a class="brand" href="#privasi">Kebijakan privasi</a> <em>(wajib)</em>', err === 'm.ok')}${ck('m.promo', 'Kirimin aku kabar fitur baru sama promo lewat email <em>(boleh nggak)</em>')}</div>` : '';
  const go_ = () => { auKeep(); return d ? `<button type="button" class="btn p" data-act="auDaftar"${val('m.ok') ? '' : ' disabled aria-describedby="au-need"'}>Daftar gratis</button>${val('m.ok') ? '' : `<p class="cap au-need" id="au-need">${ic('info', 14, 2.2)}Centang persetujuan dulu ya, baru bisa daftar.</p>`}` : `<button type="button" class="btn p" data-act="auMasuk">Masuk</button>`; };
  const side = `<aside class="au-side" style="background:${BLUE}">${orn.dots('right:0;top:0', 380, 380)}${orn.rings('right:-110px;top:-120px', 380)}${orn.coin('right:56px;top:300px', 62, -14)}${orn.coin('right:140px;top:268px', 30, 12, true)}${orn.spark('left:48%;top:120px', 14, '#eac6b8')}${orn.squiggle('left:56px;bottom:96px', 110, '#eac6b8', .7)}`
    + `<a class="au-brand" href="#landing">${G(40, '#fff', 'var(--brand)')}<b>Gaboncosplis</b></a>`
    + `<div class="au-pitch"><h2>Gajian berikutnya, udah tau aman jajan berapa.</h2><div class="au-mini" style="${GLASS}"><p>Aman jajan hari ini</p><b class="num">Rp81.500</b><span>${ic('lock', 13, 2.4)}Rp1,28jt kewajiban udah dikunci</span></div>`
    + `<ul>${['Catat sekalimat, banyak sekaligus juga bisa', 'Cicilan sama tagihan dikunci duluan', 'Pro gratis 7 hari, tanpa kartu'].map((t) => `<li>${ic('circle-check', 18, 2.2)}${t}</li>`).join('')}</ul></div>`
    + `<p class="au-foot">© 2026 Gaboncosplis · <a href="#privasi">Privasi</a> · <a href="#syarat">Syarat</a></p></aside>`;
  return `<div class="au">${side}<main class="au-main"><div class="au-top"><a class="au-home only-s" href="#landing">${G(32)}<b>Gaboncosplis</b></a><a class="back only-l" href="#landing">${ic('chevron-left', 18, 2.4)}Halaman utama</a></div>`
    + `<div class="au-form"><div><h1 class="h1">${d ? 'Bikin akun gratis' : 'Masuk lagi'}</h1><p class="sub" style="margin-top:6px">${d ? 'Cuma semenit. Abis itu langsung kebaca jatah harianmu.' : 'Lanjutin catatanmu dari HP atau laptop.'}</p></div>`
    + `<div class="seg2 au-tabs" role="group" aria-label="Daftar atau masuk">${tab('daftar', 'Daftar')}${tab('masuk', 'Masuk')}</div>`
    + `<button type="button" class="au-g" data-act="auGoogle">${GLOGO}Lanjut pakai Google</button><p class="au-or">atau pakai email</p>`
    + fields + consent + (msg ? `<p class="au-err" role="alert">${ic('circle-alert', 16, 2.2)}<span>${msg}</span></p>` : '')
    + live('mgo', go_, 'div', ' class="au-go"')
    + `<p class="au-safe">${ic('shield-check', 18, 2.2)}<span>Gaboncosplis nggak nyambung ke rekening bank dan nggak pernah minta PIN. Datamu bisa diekspor atau dihapus kapan aja.</span></p>`
    + `<p class="cap au-sw">${d ? 'Udah punya akun? <a class="brand" href="#masuk" data-act="auth" data-tab="masuk">Masuk</a>' : 'Belum punya akun? <a class="brand" href="#masuk" data-act="auth" data-tab="daftar">Daftar gratis</a>'}</p></div></main></div>`;
};
function auErr(k, msg) { UI['m.err'] = k; UI['m.msg'] = msg; rerender(); const i = document.querySelector(k === 'm.ok' ? '.au-ck.bad input' : `[data-in="${k}"]`); if (i) i.focus(); }
function auNew(name, email) {
  const th = S.theme, promo = !!val('m.promo', false);
  onbReset(); Object.assign(OB, { name, email, signed: !!name, promo });
  AF = {}; S.onboarded = false; S.theme = th; save(); go('mulai-1');
  toast(name ? `Akunmu udah jadi, ${esc(name)}. Atur dulu sebentar ya` : 'Akunmu udah jadi. Atur dulu sebentar ya');
}
function auIn() { AF = {}; if (S.onboarded) { go('beranda'); toast(`Selamat datang lagi, ${esc(S.user.name)}`); } else go('mulai-1'); }
ACT.auDaftar = () => {
  if (!val('m.ok')) return auErr('m.ok', 'Centang persetujuan Syarat &amp; ketentuan dulu ya.');
  const name = String(val('m.name', '')).trim(), email = String(val('m.email', '')).trim();
  if (!name) return auErr('m.name', 'Nama panggilannya diisi dulu ya.');
  if (!okEmail(email)) return auErr('m.email', 'Emailnya kayaknya belum bener. Cek lagi ya.');
  auNew(name, email);
};
ACT.auMasuk = () => {
  if (!okEmail(String(val('m.email', '')).trim())) return auErr('m.email', 'Emailnya kayaknya belum bener. Cek lagi ya.');
  if (!val('m.pw')) return auErr('m.pw', 'Kata sandinya belum diisi.');
  auIn();
};
ACT.auGoogle = () => {
  if (AUTH_TAB === 'daftar') {
    if (!val('m.ok')) return auErr('m.ok', 'Centang persetujuan Syarat &amp; ketentuan dulu ya, baru bisa lanjut pakai Google.');
    return auNew('', '');
  }
  auIn();
};
ACT.auForgot = () => toast('Di versi asli, link buat ganti kata sandi dikirim ke emailmu', null, 'mail');

// ============ kebijakan privasi & syarat ============
const ul = (items) => `<ul>${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
const LEGAL = {
  privasi: {
    title: 'Kebijakan privasi', sub: 'Gimana Gaboncosplis ngumpulin, makai, dan ngejaga data pribadimu.', other: ['syarat', 'Syarat &amp; ketentuan'],
    sum: ['Kami cuma minta data yang dipakai buat ngitung jatah harianmu dan ngejalanin akunmu.', 'Data keuanganmu termasuk data pribadi yang bersifat spesifik, jadi dijaga lebih ketat.', 'Gaboncosplis nggak nyambung ke rekening bank dan nggak pernah minta PIN.', 'Kamu bisa liat, benerin, ekspor, atau hapus datamu kapan aja.'],
    intro: `Gaboncosplis dikelola oleh ${phd('NAMA PT')} ("kami"), beralamat di ${phd('ALAMAT')}. Kebijakan ini disusun mengikuti Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP) dan berlaku buat semua yang pakai Gaboncosplis, baik paket Gratis maupun Pro.`,
    secs: [
      ['data', 'Data yang dikumpulkan', '<p>Kami cuma ngumpulin data yang kamu kasih sendiri waktu daftar dan pakai Gaboncosplis:</p>' + ul([
        '<b>Data akun:</b> nama panggilan, email, dan kata sandi. Kalau kamu masuk pakai Google, kami nerima nama dan email dari akun Googlemu.',
        '<b>Data keuangan yang kamu catat:</b> transaksi, saldo dompet, kewajiban (cicilan, paylater, tagihan, kiriman), target, budget, dan aset. Menurut UU PDP, data keuangan pribadi termasuk <b>data pribadi yang bersifat spesifik</b>.',
        '<b>Situasi kamu:</b> jawaban waktu daftar, yaitu tipe pemasukan, ada pasangan atau nggak, jumlah anak, dan hal yang paling bikin pusing. Buat anak, yang disimpen cuma jumlahnya, tanpa nama atau tanggal lahir.',
        '<b>Data langganan Pro:</b> paket yang dipilih, tanggal mulai dan berakhir, sama status pembayarannya.',
        '<b>Data teknis seperlunya:</b> jenis perangkat dan browser, waktu masuk, sama catatan error, buat ngejaga akunmu dan benerin masalah.',
      ]) + '<p>Yang nggak pernah kami minta: PIN, password bank, atau akses ke rekening bankmu.</p>'],
      ['guna', 'Buat apa datanya dipakai', ul([
        'Ngitung jatah harian, kewajiban yang dikunci, sama sisa uang sampai gajian.',
        'Ngirim pengingat sebelum kewajiban jatuh tempo.',
        'Nyesuaiin isi aplikasi sama situasimu, misalnya kalimat di Beranda, urutan kartu, dan saran kewajiban.',
        'Ngurus akun dan langganan Pro.',
        'Ngejaga keamanan dan nyegah penyalahgunaan akun.',
        'Ngirim kabar fitur baru dan promo, cuma kalau kamu centang persetujuannya. Bisa dimatiin kapan aja.',
      ]) + '<p>Gaboncosplis nggak pasang iklan, jadi datamu nggak dipakai buat nargetin iklan.</p>'],
      ['dasar', 'Dasar pemrosesan', '<p>Kami memproses data pribadimu berdasarkan dasar yang diatur UU PDP:</p>' + ul([
        '<b>Persetujuan:</b> waktu daftar kamu centang setuju sama kebijakan ini, termasuk buat data keuangan yang bersifat spesifik. Persetujuan buat kabar promo dimintain terpisah dan boleh nggak dikasih.',
        '<b>Pemenuhan perjanjian:</b> buat ngejalanin layanan yang kamu pakai sesuai Syarat &amp; ketentuan, termasuk langganan Pro.',
        '<b>Kewajiban hukum:</b> kalau ada peraturan yang mewajibkan kami nyimpen atau ngasih data tertentu.',
        '<b>Kepentingan yang sah:</b> buat ngejaga keamanan layanan dan nyegah penipuan.',
      ])],
      ['pihak', 'Pihak lain yang terlibat', '<p>Buat ngejalanin Gaboncosplis, kami kerja sama dengan beberapa pihak. Mereka cuma boleh makai datamu buat keperluan layanan ini:</p>' + ul([
        `<b>Penyedia hosting:</b> ${phd('PENYEDIA HOSTING')}, tempat datamu disimpen. Lokasi server: ${phd('LOKASI SERVER')}.`,
        '<b>Login Google:</b> kalau kamu pilih masuk pakai Google. Kami nggak pernah nerima kata sandi Googlemu.',
        `<b>Penyedia pembayaran:</b> ${phd('PENYEDIA PEMBAYARAN')}, buat proses langganan Pro. Data kartu atau rekening yang kamu masukin waktu bayar diproses langsung oleh mereka.`,
      ]) + '<p>Di luar itu, datamu cuma dibuka kalau diwajibkan peraturan perundang-undangan.</p>'],
      ['lama', 'Berapa lama disimpen', `<p>Datamu disimpen selama akunmu aktif. Kalau kamu hapus akun, datamu dihapus paling lambat ${phd('JANGKA WAKTU HAPUS')} setelahnya, kecuali data yang wajib disimpen lebih lama menurut peraturan, misalnya bukti pembayaran Pro.</p>`],
      ['hak', 'Hak kamu', '<p>Sesuai UU PDP, kamu punya hak buat:</p>' + ul([
        '<b>Akses:</b> liat data apa aja yang kami simpen tentang kamu.',
        '<b>Koreksi:</b> benerin data yang salah. Kebanyakan bisa langsung kamu ubah sendiri di aplikasi.',
        '<b>Hapus:</b> hapus akun beserta datanya lewat Akun › Privasi &amp; data.',
        '<b>Bawa data keluar:</b> ekspor catatanmu ke CSV kapan aja, gratis.',
        '<b>Tarik persetujuan:</b> matiin kabar promo kapan aja, atau tarik persetujuan pemrosesan data dengan berhenti pakai dan hapus akun.',
      ]) + `<p>Buat hak yang belum ada tombolnya di aplikasi, email ke ${phd('EMAIL KONTAK')}. Kami jawab paling lambat ${phd('JANGKA WAKTU JAWAB')}.</p>`],
      ['bocor', 'Kalau terjadi kebocoran', '<p>Kalau terjadi kegagalan pelindungan data pribadimu, kami kabarin kamu secara tertulis <b>paling lambat 3x24 jam</b>. Isinya: data apa yang terungkap, kapan dan gimana kejadiannya, sama apa yang kami lakuin buat nanganin dan mulihinnya.</p>'],
      ['kontak', 'Kontak', '<p>Ada pertanyaan soal privasi atau mau pakai hakmu? Hubungi kami:</p>'],
    ],
  },
  syarat: {
    title: 'Syarat &amp; ketentuan', sub: 'Aturan main pakai Gaboncosplis, ditulis sesingkat mungkin.', other: ['privasi', 'Kebijakan privasi'],
    sum: ['Gaboncosplis itu alat bantu nyatet dan ngitung, bukan bank dan bukan penasihat keuangan.', 'Paket Gratis cukup buat sehari-hari. Pro bisa dicoba 7 hari tanpa kartu.', 'Kamu bisa berhenti kapan aja, datamu tetap bisa diekspor dulu.'],
    intro: `Dengan daftar dan pakai Gaboncosplis, kamu setuju sama syarat ini. Layanan ini dikelola oleh ${phd('NAMA PT')}, beralamat di ${phd('ALAMAT')}.`,
    secs: [
      ['akun', 'Akun', ul([
        'Kamu daftar pakai email atau akun Google, dan data yang kamu isi harus bener.',
        'Satu akun buat satu orang. Jaga kata sandimu dan kabarin kami kalau ada yang aneh sama akunmu.',
        'Semua yang kamu catat tetap punyamu. Kami cuma makai data itu sesuai <a class="brand" href="#privasi">Kebijakan privasi</a>.',
        'Akun bisa kami batasi kalau dipakai buat hal yang melanggar hukum atau ngeganggu layanan.',
      ])],
      ['paket', 'Gratis dan Pro', '<p><b>Gratis</b> buat kebutuhan harian: catat, jatah aman, sampai 5 dompet dan 5 kewajiban, 1 target, budget, pengingat, ekspor CSV, dan tanpa iklan.</p>'
        + `<p><b>Pro</b> harganya Rp25.000 sebulan atau Rp199.000 setahun ${phd('KETERANGAN PAJAK')}. Isinya: semua Cek keputusan besar tanpa batas, biaya asli paylater, simulasi pelunasan, target tanpa batas, aset &amp; kekayaan bersih, budget naik-turun buat freelancer, mode berdua, tabungan musiman otomatis, sama tren 12 bulan &amp; unduh PDF.</p>`
        + '<p>Kalau kamu balik ke Gratis dan datamu lewat batas paket Gratis, datanya nggak dihapus. Yang lewat batas jadi baca-saja sampai kamu lanjut Pro atau ngurangin sendiri.</p>'],
      ['coba', 'Masa coba dan cara berhenti', ul([
        'Pro bisa dicoba gratis 7 hari, tanpa masukin kartu.',
        'Abis 7 hari, akunmu balik ke Gratis sendiri kalau kamu nggak lanjut. Nggak ada tagihan otomatis.',
        'Langganan Pro bisa dihentiin kapan aja dari Akun. Pro tetap jalan sampai akhir periode yang udah dibayar, abis itu balik ke Gratis.',
        `Ketentuan pengembalian dana: ${phd('KETENTUAN REFUND')}.`,
        'Mau berhenti total? Hapus akun dari Akun › Privasi &amp; data. Ekspor datamu dulu kalau masih butuh.',
      ])],
      ['nasihat', 'Bukan nasihat keuangan', '<p>Jatah harian, Cek dulu, biaya asli paylater, dan saran lain di Gaboncosplis dihitung dari data yang kamu masukin. Hasilnya buat bantu kamu mikir, <b>bukan nasihat keuangan, investasi, pajak, atau hukum</b>. Keputusan tetap di tangan kamu.</p><p>Gaboncosplis bukan bank atau lembaga keuangan. Kami nggak nyimpen, nerima, atau mindahin uangmu.</p>'],
      ['batas', 'Batas tanggung jawab', '<p>Kami berusaha bikin hitungan yang akurat dan layanan yang selalu nyala, tapi Gaboncosplis disediakan apa adanya. Sejauh diizinkan hukum, kami nggak bertanggung jawab atas kerugian karena:</p>' + ul([
        'data yang salah atau belum dicatat,',
        'keputusan yang kamu ambil berdasarkan hitungan di aplikasi,',
        'gangguan dari pihak lain di luar kendali kami, misalnya penyedia internet atau layanan Google.',
      ]) + `<p>Total tanggung jawab kami paling banyak ${phd('BATAS TANGGUNG JAWAB')}.</p>`],
      ['ubah', 'Perubahan syarat', `<p>Syarat ini bisa kami ubah kalau layanan atau aturannya berubah. Perubahan penting dikabarin lewat email atau di aplikasi paling lambat ${phd('JANGKA WAKTU')} sebelum berlaku. Kalau kamu nggak setuju, kamu bisa berhenti dan hapus akun. Kalau tetap pakai setelah tanggal berlaku, artinya kamu setuju sama syarat yang baru.</p>`],
      ['kontak', 'Kontak', '<p>Ada yang mau ditanyain soal syarat ini? Hubungi kami:</p>'],
    ],
  },
};
function legalPage(k) {
  const L = LEGAL[k];
  setTimeout(lgSpy, 0);
  const toc = (cls) => L.secs.map(([id, t], i) => `<a class="${cls}" href="#${k}" data-act="lgTo" data-to="${id}"><span class="n num">${i + 1}</span>${t}</a>`).join('');
  const contact = `<div class="lgl-ct">${G(40)}<div><b>${phd('NAMA PT')}</b><p>${ic('map-pin', 15, 2)}${phd('ALAMAT')}</p><p>${ic('mail', 15, 2)}${phd('EMAIL KONTAK')}</p></div></div>`;
  const tabs = `<div class="lgl-tabs" role="group" aria-label="Dokumen legal"><a href="#privasi" class="${k === 'privasi' ? 'on' : ''}"${k === 'privasi' ? ' aria-current="page"' : ''}>Kebijakan privasi</a><a href="#syarat" class="${k === 'syarat' ? 'on' : ''}"${k === 'syarat' ? ' aria-current="page"' : ''}>Syarat &amp; ketentuan</a></div>`;
  return `<div class="lp">${webNav()}<main class="lgl"><div class="wrap-w"><header class="lgl-head">${tabs}<h1>${L.title}</h1><p class="lgl-sub">${L.sub}</p>`
    + `<p class="lgl-meta"><span>${ic('calendar', 15, 2)}Berlaku mulai ${phd('TANGGAL BERLAKU')}</span><span>${ic('scale', 15, 2)}Mengikuti UU No. 27 Tahun 2022</span></p>`
    + `<div class="lgl-draft" role="note">${ic('file-pen-line', 20, 2)}<p><b>Draf.</b> Teks final dicek konsultan hukum sebelum rilis.</p></div></header>`
    + `<div class="lgl-grid"><nav class="lgl-toc only-l" aria-label="Isi halaman"><p class="lgl-toc-h">Isi halaman</p>${toc('')}<a class="lgl-other" href="#${L.other[0]}">${ic('file-text', 16, 2)}${L.other[1]}${ic('arrow-right', 15, 2.2)}</a></nav>`
    + `<article class="lgl-doc"><details class="lgl-tocm only-s"><summary>${ic('list', 17, 2)}Isi halaman${ic('chevron-down', 18, 2.2)}</summary><div>${toc('')}</div></details>`
    + `<div class="lgl-sum"><p class="lgl-sum-h">${ic('sparkles', 16, 2.2)}Ringkasnya</p><ul>${L.sum.map((t) => `<li>${ic('check', 16, 2.6)}<span>${t}</span></li>`).join('')}</ul></div>`
    + `<p class="lgl-intro">${L.intro}</p>`
    + L.secs.map(([id, t, h], i) => `<section id="lg-${id}"><h2><span class="n num">${i + 1}</span>${t}</h2>${h}${id === 'kontak' ? contact : ''}</section>`).join('')
    + `<div class="lgl-end"><span class="cap">Baca juga</span><a class="brand" href="#${L.other[0]}">${L.other[1]}${ic('arrow-right', 15, 2.4)}</a></div></article></div></div></main>${webFoot()}</div>`;
}
PAGES.privasi = () => legalPage('privasi');
PAGES.syarat = () => legalPage('syarat');
ACT.lgTo = (el) => { const m = el.closest('details'); if (m) m.open = false; const t = document.getElementById('lg-' + el.dataset.to); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 84, behavior: 'smooth' }); };
function lgSpy() {
  const links = document.querySelectorAll('.lgl-toc a[data-to]'); if (!links.length) return;
  const secs = [...document.querySelectorAll('.lgl-doc section[id]')]; let cur = secs[0] && secs[0].id;
  secs.forEach((s) => { if (s.getBoundingClientRect().top < 160) cur = s.id; });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secs.length) cur = secs[secs.length - 1].id;
  links.forEach((a) => a.classList.toggle('on', 'lg-' + a.dataset.to === cur));
}
window.addEventListener('scroll', lgSpy, { passive: true });
window.addEventListener('hashchange', () => setTimeout(lgSpy, 0));

// ============ 404 ============
PAGES.notfound = () => {
  const path = ROUTE.path || '';
  return `<section class="nf card"><div class="nf-art" aria-hidden="true"><span class="nf-ring"></span><span class="nf-disc">${gmark('var(--brand)', 132, 'var(--brand-tint)', '30 40 190 180')}</span><span class="nf-tag num">404</span>`
    + `${orn.spark('left:18px;top:34px', 16, '#eac6b8')}${orn.spark('right:22px;bottom:40px', 12, 'var(--brand)', .55)}${orn.spark('right:8px;top:70px', 9, '#eac6b8', .9)}</div>`
    + `<div style="display:grid;gap:8px;justify-items:center"><h1 class="nf-h">Halaman ini nggak ketemu</h1><p class="sub">Linknya mungkin salah ketik, atau halamannya udah pindah. Tenang, jatahmu aman.</p></div>`
    + (path ? `<code class="nf-path">#${esc(path)}</code>` : '')
    + `<div class="nf-acts">${btn('Ke Beranda', 'p', { href: '#beranda', icon: 'house' })}${btn('Catat', 's', { act: 'catat', icon: 'pencil-line' })}</div>`
    + `<p class="cap">Atau buka <a class="brand" href="#transaksi">Transaksi</a>, <a class="brand" href="#kewajiban">Kewajiban</a>, atau <a class="brand" href="#dompet">Dompet</a>.</p></section>`;
};

// ============ onboarding (#mulai-1 sampai #mulai-7) ============
const OB0 = () => ({ name: '', email: '', signed: false, promo: false, inc: '', tang: 'sendiri', anak: 0, pasKerja: false, pusing: '',
  payday: 25, income: 0, extraOn: false, extraName: '', extra: 0, low: 0, high: 0, src: ['proyek'], wallets: ['bca', 'gopay', 'cash'], bal: {}, bills: [], cats: null });
let OB = OB0();
function onbReset() { OB = OB0(); }
// sambungan buat kode lama (Akun > Mulai dari nol, dll) yang masih ngosongin ONB.name/bills/bal: sekarang ngereset onboarding baru
const ONB = { set name(v) { onbReset(); }, set bills(v) { /* ikut direset di atas */ }, set bal(v) { /* ikut direset di atas */ }, get name() { return OB.name; }, get bills() { return OB.bills; }, get bal() { return OB.bal; } };
const OB_STEPS = 7;
const OB_SRC = [['proyek', 'Proyek klien'], ['jualan', 'Jualan'], ['ngajar', 'Ngajar atau les'], ['konten', 'Bikin konten'], ['ojol', 'Ojol'], ['lain', 'Lainnya']];
// preset kewajiban: [nama, brand, ikon, kategori, nominal, tanggal]
const OB_BILL = {
  kos: ['Kos', 'kos', 'house', 'tinggal', 1500000, 1], kontrak: ['Kontrakan', null, 'house', 'tinggal', 2500000, 1],
  ortu: ['Kiriman ortu', null, 'hand-heart', 'kirim', 1000000, 26], pln: ['Listrik', 'pln', 'zap', 'tagihan', 300000, 5],
  net: ['Internet', null, 'wifi', 'pulsa', 350000, 15], bpjs: ['BPJS Kesehatan', 'bpjs', 'shield-check', 'asuransi', 100000, 10],
  bpjsk: ['BPJS keluarga', 'bpjs', 'shield-check', 'asuransi', 300000, 10], day: ['Daycare', null, 'baby', 'anak', 1800000, 3],
  spp: ['SPP sekolah', null, 'school', 'anak', 750000, 10], spl: ['SPayLater', 'shopee', 'credit-card', 'cicilan', 450000, 15],
  krd: ['Kredivo', 'kredivo', 'credit-card', 'cicilan', 780000, 20], akl: ['Akulaku', 'akulaku', 'credit-card', 'cicilan', 350000, 18],
  mtr: ['Cicilan motor', null, 'bike', 'cicilan', 1100000, 12], nfx: ['Netflix', 'netflix', 'tv', 'langganan', 54000, 18], spot: ['Spotify', 'spotify', 'music', 'langganan', 54990, 20],
};
const OB_CATG = [['pokok', ['makan', 'belanja', 'transport', 'sehat']], ['gaya', ['jajan', 'pribadi', 'rawat', 'hobi']], ['keluarga', ['kirim', 'anak', 'hadiah']]];
const obFam = () => OB.tang === 'pasangan' || OB.anak > 0;
const obVar = () => OB.inc === 'nggak';
const obCats = () => OB.cats || [...Object.keys(BUDGET0), ...(OB.anak > 0 ? ['anak'] : [])];
function obBillKeys() {
  const fam = obFam(), top = [];
  if (OB.pusing === 'ortu') top.push('ortu');
  if (OB.anak > 0) top.push('day', 'spp', 'bpjsk');
  if (OB.pusing === 'paylater') top.push('spl', 'krd', 'akl');
  if (OB.pusing === 'tagihan') top.push('pln', 'net', fam ? 'bpjsk' : 'bpjs');
  top.push(fam ? 'kontrak' : 'kos');
  const t = [...new Set(top)];
  const rest = ['ortu', 'pln', 'net', fam ? 'bpjsk' : 'bpjs', 'spl', 'krd', 'mtr', 'nfx', 'spot', fam ? 'kos' : 'kontrak'].filter((k) => !t.includes(k));
  return { top: t, rest: [...new Set(rest)] };
}
function obAddBill(k) { const [name, brand, icon, kind, amt, day] = OB_BILL[k]; if (!OB.bills.some((b) => b.key === k)) OB.bills.push({ key: k, name, brand, icon, kind, amt, day }); }
// saran budget awal: dari angka default, disesuaiin sama pemasukan dan keluarga
function obBudget(c) {
  const inc = obVar() ? ((OB.low || OB.high) + (OB.high || OB.low)) / 2 : OB.income;
  const f = inc ? Math.min(1.8, Math.max(.6, inc / 7500000)) : 1;
  const base = { ...BUDGET0, anak: 1200000 }[c] || 200000;
  const m = obFam() ? ({ makan: 1.6, belanja: 3, jajan: .7, hobi: .7 }[c] || 1) : 1;
  return Math.max(50000, Math.round(base * f * m / 50000) * 50000);
}
// saran semua kategori yang dipantau, diciutin kalau totalnya lewat sisa pemasukan abis kewajiban
function obBudgets() {
  const raw = {}; obCats().forEach((c) => { raw[c] = obBudget(c); });
  const inc = obVar() ? ((OB.low || OB.high) + (OB.high || OB.low)) / 2 : OB.income + (OB.inc === 'campur' || OB.extraOn ? OB.extra : 0);
  const room = Math.max(0, inc - OB.bills.reduce((a, b) => a + (b.amt || 0), 0)) * .85, sum = Object.values(raw).reduce((a, v) => a + v, 0);
  if (inc && room > 0 && sum > room) { const k = room / sum; for (const c in raw) raw[c] = Math.max(50000, Math.round(raw[c] * k / 50000) * 50000); }
  return raw;
}
function obCollect() {
  if (UI['o.name'] != null) OB.name = String(UI['o.name']).trim();
  [['o.inc', 'income'], ['o.extra', 'extra'], ['o.low', 'low'], ['o.high', 'high']].forEach(([k, f]) => { if (UI[k] != null) OB[f] = numIn(UI[k]); });
  if (UI['o.xn'] != null) OB.extraName = String(UI['o.xn']).trim();
  Object.keys(UI).filter((k) => k.startsWith('o.b.')).forEach((k) => { OB.bal[k.slice(4)] = numIn(UI[k]); });
  OB.bills.forEach((b, i) => { if (UI['o.k.' + i] != null) b.amt = numIn(UI['o.k.' + i]); });
}
// tanggal jatuh tempo berikutnya dari tanggal tiap bulan
function obNextDay(d) { const T = today(); let x = payOn(T.getFullYear(), T.getMonth(), d); if (x < T) x = payOn(T.getFullYear(), T.getMonth() + 1, d); return x; }
// isi ulang form dari OB pas balik ke langkah sebelumnya
const obSeed = (k, v) => { if (UI[k] == null && v) UI[k] = String(v); };
function obBuild() {
  const v = obVar(), T = today();
  const ws = OB.wallets.map((k) => { const [, n, t] = WBRANDS.find((b) => b[0] === k); return { id: k, brand: k, name: n, type: t, sub: '', bal: OB.bal[k] || 0 }; });
  const bank = ws.find((w) => w.type === 'bank') || ws[0];
  if (bank) bank.sub = v ? 'Bayaran klien masuk ke sini' : 'Gaji masuk ke sini';
  const budget = obBudgets();
  const lo = OB.low || OB.high, hi = OB.high || OB.low, side = !v && (OB.inc === 'campur' || OB.extraOn);
  return {
    v: 1, onboarded: true, theme: (S && S.theme) || 'light', persona: null,
    situasi: OB.pusing === 'ortu' ? 'ortu' : OB.tang === 'pasangan' ? 'nikah' : OB.pusing === 'paylater' ? 'paylater' : 'sendiri',
    profile: { inc: OB.inc || 'tetap', tang: OB.tang, anak: OB.anak, pasKerja: OB.tang === 'pasangan' && !!OB.pasKerja, pusing: OB.pusing || 'nabung', jam: true, jamBulan: 173 },
    user: { name: OB.name || 'Kamu', email: OB.email || '', payday: v ? 1 : OB.payday, income: v ? Math.round((lo + hi) / 2 / 1000) * 1000 : OB.income, low: v ? lo : 0, high: v ? hi : 0,
      plan: 'trial', variable: v, since: iso(T), trialEnd: iso(addD(T, 7)), extra: side ? OB.extra : 0, extraName: side ? OB.extraName : '', src: v ? OB.src.slice() : [], promo: !!OB.promo },
    wallets: ws, tx: [],
    bills: OB.bills.map((b) => ({ id: 'k' + uid(), brand: b.brand || 'custom', icon: b.icon, name: b.name, note: CAT[b.kind][0], kind: b.kind, amt: b.amt, next: iso(obNextDay(b.day)), w: bank ? bank.id : 'cash' })),
    targets: [], assets: [], budget, lastWallet: {}, read: [], hist: [],
  };
}
function obTop(n) {
  const left = n > 1 ? `<a class="back" href="#mulai-${n - 1}" data-act="obGo" data-n="${n - 1}">${ic('chevron-left', 18, 2.4)}Kembali</a>` : '<span class="cap" style="font-weight:600">Selamat datang</span>';
  return `<div class="onb-top">${left}<span class="cap">Langkah ${n} dari ${OB_STEPS}</span></div><div class="step" role="progressbar" aria-label="Langkah ${n} dari ${OB_STEPS}" aria-valuemin="1" aria-valuemax="${OB_STEPS}" aria-valuenow="${n}">${Array.from({ length: OB_STEPS }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</div>`;
}
const obNext = (n, label = 'Lanjut', dis) => btn(label, 'p', { act: 'obGo', data: { n }, disabled: dis });
const obNote = (t, i = 'info') => `<p class="ob-note">${ic(i, 17, 2.1)}<span>${t}</span></p>`;
// hasil jatah pertama dari jawaban onboarding
function obJatah() { const T0 = obBuild(), keep = S; S = T0; const J = jatah(); S = keep; return { T0, J }; }

PAGES.mulai = (n) => {
  n = +n; if (!(n >= 1 && n <= OB_STEPS)) n = 1;
  const wrap = (inner) => `<div class="ob-card">${obTop(n)}${inner}</div>`;
  if (n === 1) {
    const demo = val('o.demo')
      ? `<div class="card ob-demo"><div class="between"><b>Pilih contoh yang paling mirip kamu</b><button type="button" class="x" data-act="setr" data-k="o.demo" data-v="" aria-label="Tutup pilihan contoh">${ic('x', 16, 2.2)}</button></div>`
        + ['raka', 'dinda', 'sekar', 'fajar'].map((k) => `<button type="button" class="ob-who" data-act="obDemo" data-who="${k}"><span class="lp-av" style="--c:${WHO[k][0]}">${PERSONA[k].name[0]}</span><span style="flex:1;text-align:left"><b>${PERSONA[k].name}</b><small>${{ raka: 'Lajang, ada paylater', dinda: 'Bantu ortu tiap bulan', sekar: 'Freelance, pemasukan nggak tentu', fajar: 'Udah nikah, 1 anak' }[k]}</small></span>${ic('chevron-right', 18, 2.2, ' style="color:var(--ink-3)"')}</button>`).join('')
        + '<p class="cap">Data contoh kesimpen di browser ini aja. Kapan pun bisa mulai dari nol lewat Akun.</p></div>'
      : btn('Liat pakai data contoh dulu', 's', { act: 'setr', data: { k: 'o.demo', v: '1' } });
    return wrap(`<div class="onb-hero"><span aria-hidden="true" class="onb-orn">${orn.dots('right:0;top:0', 260, 260) + orn.rings('right:-70px;top:-60px', 240) + orn.coin('right:26px;top:18px', 56, -14) + orn.coin('right:96px;top:30px', 30, 12, true) + orn.spark('left:52%;top:30px', 14, '#eac6b8') + orn.spark('right:150px;top:200px', 12, '#faf6ed', .8)}</span>`
      + `<div style="position:relative;display:grid;gap:10px">${OB.name ? `<span class="ob-hai">Hai, ${esc(OB.name)}</span>` : G(52, '#fff', 'var(--brand)')}<h1 style="font-weight:800;font-size:34px;line-height:40px;letter-spacing:-.02em;max-width:330px">Tiap hari tau aman jajan berapa.</h1><p style="font-size:16px;line-height:22px;color:rgba(255,255,255,.85);max-width:340px">Catat cukup ngetik "kopi 25rb gopay". Cicilan sama tagihan dikunci duluan, sisanya dibagi rata sampai gajian.</p></div></div>`
      + `<div class="onb-body">${[['pencil-line', '#257de0', 'Nyatet sekalimat', 'Banyak sekaligus juga bisa, pisahin pakai koma'], ['lock', '#0B8A80', 'Kewajiban dikunci', 'Paylater, kos, kiriman ortu nggak ganggu jatah harian'], ['target', '#D9447E', 'Target kebaca', 'Tau sebulan perlu nyisihin berapa']].map(([i, c, t, s]) => `<div class="row" style="gap:12px">${stile(i, c, 40)}<div><b>${t}</b><p class="cap">${s}</p></div></div>`).join('')}`
      + `<div style="display:grid;gap:8px;margin-top:8px">${btn('Mulai, cuma 1 menit', 'p', { act: 'obGo', data: { n: 2 } })}${demo}</div>`
      + `<p class="cap" style="text-align:center">${OB.signed ? 'Jawabanmu bisa diubah kapan aja di Akun.' : 'Udah punya akun? <a class="brand" href="#masuk" data-act="auth" data-tab="masuk" style="font-weight:600">Masuk</a>'}</p></div>`);
  }
  if (n === 2) {
    obSeed('o.name', OB.name);
    const ch = (k, v, icon, col, t, s) => { const on = OB[k] === v; return `<button type="button" class="ob-ch${on ? ' on' : ''}" data-act="obSet" data-k="${k}" data-v="${v}" aria-pressed="${on}">${stile(icon, col, 34)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`; };
    const seg = (k, opts, label) => `<div class="ob-seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" class="${OB[k] === v ? 'on' : ''}" data-act="obSet" data-k="${k}" data-v="${v}" aria-pressed="${OB[k] === v}">${t}</button>`).join('')}</div>`;
    const q = (no, t, inner) => `<div class="ob-q"><p class="ob-ql"><span class="num">${no}</span>${t}</p>${inner}</div>`;
    return wrap(`<div class="onb-body"><div><h1 class="h1">Situasi kamu sekarang</h1><p class="sub" style="margin-top:4px">Tiga pertanyaan singkat, biar contoh sama sarannya pas buat kamu.</p></div>`
      + (OB.signed ? '' : fld('Panggilannya siapa?', textIn('o.name', 'misal: Raka', 'Nama panggilan', { max: 20, icon: 'user-round' })))
      + q(1, 'Pemasukanmu kayak gimana?', `<div class="ob-ch3">${ch('inc', 'tetap', 'banknote', '#2B8A3E', 'Gaji tetap', 'Gajian tiap bulan')}${ch('inc', 'nggak', 'briefcase', '#0F8BA0', 'Nggak tentu, freelance', 'Bayaran per proyek')}${ch('inc', 'campur', 'layers', '#6741D9', 'Campuran', 'Gaji plus sampingan')}</div>`)
      + q(2, 'Siapa aja yang kamu tanggung?', `<div class="ob-ch2">${ch('tang', 'sendiri', 'user-round', '#257de0', 'Sendiri')}${ch('tang', 'pasangan', 'heart', '#D9447E', 'Ada pasangan')}</div>`
        + `<div class="ob-sub"><span>Jumlah anak</span>${seg('anak', [[0, '0'], [1, '1'], [2, '2'], [3, '3+']], 'Jumlah anak')}</div>`
        + (OB.tang === 'pasangan' ? `<div class="ob-sub"><span>Pasangan juga punya pemasukan?</span>${seg('pasKerja', [[true, 'Ya'], [false, 'Nggak']], 'Pasangan punya pemasukan')}</div>` : ''))
      + q(3, 'Yang paling bikin pusing soal uang?', `<div class="ob-ch2">${ch('pusing', 'paylater', 'credit-card', '#6741D9', 'Paylater &amp; cicilan')}${ch('pusing', 'ortu', 'hand-heart', '#C2255C', 'Kiriman ortu')}${ch('pusing', 'tagihan', 'receipt', '#E8590C', 'Tagihan bulanan')}${ch('pusing', 'nabung', 'piggy-bank', '#0B8A80', 'Susah nabung')}</div>`)
      + obNote('Bisa diubah kapan aja di Akun › Situasi kamu. Buat anak, yang disimpen cuma jumlahnya, tanpa nama atau tanggal lahir.', 'shield-check')
      + obNext(3, 'Lanjut', !OB.inc || !OB.pusing) + (!OB.inc || !OB.pusing ? `<p class="cap" style="text-align:center;margin-top:-6px">Pilih ${!OB.inc ? 'tipe pemasukan' : ''}${!OB.inc && !OB.pusing ? ' sama ' : ''}${!OB.pusing ? 'yang paling bikin pusing' : ''} dulu ya.</p>` : '') + '</div>');
  }
  if (n === 3) {
    ['inc:income', 'extra:extra', 'low:low', 'high:high'].forEach((x) => { const [k, f] = x.split(':'); obSeed('o.' + k, OB[f]); }); obSeed('o.xn', OB.extraName);
    if (obVar()) {
      LIVE.obAvg = () => { const lo = numIn(val('o.low')), hi = numIn(val('o.high')); return lo || hi ? `${ic('chart-no-axes-column', 16, 2.2)}<span>Rata-ratanya sekitar <b class="num">${rb(Math.round(((lo || hi) + (hi || lo)) / 2 / 10000) * 10000)}</b> sebulan${lo && hi && lo > hi ? '. Bulan sepi kok lebih gede dari bulan ramai? Cek lagi ya.' : ''}</span>` : `${ic('chart-no-axes-column', 16, 2.2)}<span>Isi dua-duanya, nanti kebaca rata-ratanya.</span>`; };
      return wrap(`<div class="onb-body"><div><h1 class="h1">Pemasukanmu kira-kira berapa?</h1><p class="sub" style="margin-top:4px">Nggak usah persis. Cukup kira-kira sebulan pas lagi sepi sama pas lagi ramai.</p></div>`
        + `<div class="g2 ob-g2">${fld('Bulan sepi', moneyIn('o.low', '0', true, 'Pemasukan bulan sepi'))}${fld('Bulan ramai', moneyIn('o.high', '0', true, 'Pemasukan bulan ramai'))}</div>`
        + `<p class="cap row ob-avg" data-live="obAvg" style="gap:6px">${LIVE.obAvg()}</p>`
        + `<div class="ob-q"><p class="ob-ql">Dari mana aja? <span class="cap" style="font-weight:500">Boleh lebih dari satu</span></p><div style="display:flex;gap:8px;flex-wrap:wrap">${OB_SRC.map(([k, t]) => { const on = OB.src.includes(k); return `<button type="button" class="pill ob-pill${on ? ' on' : ''}" data-act="obSrc" data-k="${k}" aria-pressed="${on}">${on ? ic('check', 14, 2.6) : ic('plus', 14, 2.4)}${t}</button>`; }).join('')}</div></div>`
        + `<div class="ob-explain">${stile('calendar-range', '#0F8BA0', 40)}<div><b>Periodemu ikut bulan kalender</b><p class="cap">Tanggal 1 sampai akhir bulan, bukan dari gajian ke gajian. Jatah harian dihitung dari uang yang udah masuk aja, jadi bayaran yang belum cair nggak ikut dihitung.</p><p class="cap" style="margin-top:6px">Angka sepi sama ramai dipakai buat saran dana cadangan dan budget.</p></div></div>`
        + obNext(4) + '</div>');
    }
    const extra = OB.inc === 'campur' || OB.extraOn
      ? `<div class="card ob-extra"><div class="between"><b>${OB.inc === 'campur' ? 'Pemasukan sampingan' : 'Sumber lain'}</b>${OB.inc === 'campur' ? '' : `<button type="button" class="x" data-act="obExtra" data-v="" aria-label="Hapus sumber lain">${ic('x', 16, 2.2)}</button>`}</div>`
        + `<div class="g2 ob-g2">${fld('Dari mana?', textIn('o.xn', OB.inc === 'campur' ? 'misal: Proyek desain' : 'misal: Jualan online', 'Nama sumber pemasukan', { max: 30 }))}${fld('Kira-kira sebulan', moneyIn('o.extra', '0', false, 'Pemasukan sampingan sebulan'))}</div>`
        + `<p class="cap">Sampingan baru nambah jatah pas uangnya beneran masuk. Catat aja kayak biasa, misal "fee desain 1,5jt bca".</p></div>`
      : `<button type="button" class="btn g ob-add" data-act="obExtra" data-v="1">${ic('plus', 18, 2.4)}Ada pemasukan lain? Tambahin (boleh dilewat)</button>`;
    return wrap(`<div class="onb-body"><div><h1 class="h1">Gajian tanggal berapa?</h1><p class="sub" style="margin-top:4px">Jatahmu dihitung dari gajian ke gajian.</p></div>`
      + `<div class="days">${Array.from({ length: 31 }, (_, i) => `<button type="button" class="${OB.payday === i + 1 ? 'on' : ''}" data-act="obDay" data-v="${i + 1}" aria-pressed="${OB.payday === i + 1}" aria-label="Tanggal ${i + 1}">${i + 1}</button>`).join('')}</div>`
      + '<p class="cap">Tanggal 29 sampai 31 otomatis maju ke akhir bulan kalau bulannya lebih pendek.</p>'
      + fld(OB.inc === 'campur' ? 'Gaji tetapnya berapa sebulan?' : 'Gajinya berapa sebulan?', moneyIn('o.inc', '0', true, 'Gaji sebulan'))
      + '<p class="cap" style="margin-top:-6px">Buat ngitung setara jam kerja sama saran target. Boleh dikira-kira.</p>'
      + extra + obNext(4) + '</div>');
  }
  if (n === 4) {
    const grid = ['bca', 'mandiri', 'bri', 'bni', 'jago', 'seabank', 'gopay', 'ovo', 'dana', 'shopee', 'kmt', 'cash'].map((k) => { const on = OB.wallets.includes(k), nm = WBRANDS.find((b) => b[0] === k)[1];
      return `<button type="button" class="lgpick${on ? ' on' : ''}" data-act="obW" data-v="${k}" aria-pressed="${on}"><span style="position:relative">${logo(k, 48, 15)}${on ? `<span class="tick">${ic('check', 11, 3.2)}</span>` : ''}</span><span class="tiny" style="color:var(--ink);font-weight:600">${nm}</span></button>`; }).join('');
    OB.wallets.forEach((k) => obSeed('o.b.' + k, OB.bal[k]));
    const bal = OB.wallets.map((k) => { const nm = WBRANDS.find((b) => b[0] === k)[1]; return `<div class="row ob-brow">${logo(k, 36)}<b style="flex:1">${nm}</b><div class="ob-amt">${moneyIn('o.b.' + k, '0', false, 'Saldo ' + nm)}</div></div>`; }).join('');
    LIVE.obTot = () => { const t = OB.wallets.reduce((a, k) => a + numIn(val('o.b.' + k)), 0); return `<span class="cap">Total di ${OB.wallets.length} dompet</span><b class="num">${rp(t)}</b>`; };
    return wrap(`<div class="onb-body"><div><h1 class="h1">Uangmu disimpen di mana aja?</h1><p class="sub" style="margin-top:4px">Pilih semua yang kamu pakai, terus isi saldonya sekarang.</p></div><div class="logo-grid ob-lg">${grid}</div>`
      + (OB.wallets.length ? `<p class="lbl" style="margin:4px 4px -2px">Saldonya sekarang</p><div class="card" style="display:grid;gap:10px">${bal}<div class="between ob-tot" data-live="obTot">${LIVE.obTot()}</div></div><p class="cap">Liat di aplikasinya masing-masing. Nggak usah persis, nanti bisa disesuaiin.</p>` : '')
      + (obVar() ? obNote('Jatahmu dihitung dari saldo yang udah ada di sini. Bayaran yang belum cair nggak usah dimasukin.', 'wallet') : '')
      + (OB.wallets.length > LIMIT.dompet ? obNote(`Paket Gratis nyimpen sampai ${LIMIT.dompet} dompet. Selama coba Pro 7 hari semuanya kebuka, abis itu yang lewat batas jadi baca-saja. Datanya nggak ilang.`, 'sparkles') : '')
      + `<p class="cap">Bank kamu nggak ada? Nanti bisa bikin kartu sendiri di Dompet.</p>${obNext(5, 'Lanjut', !OB.wallets.length)}${OB.wallets.length ? '' : '<p class="cap" style="text-align:center;margin-top:-6px">Pilih minimal satu dompet dulu ya.</p>'}</div>`);
  }
  if (n === 5) {
    const { top, rest } = obBillKeys();
    const chip = (k, hot) => { const [nm, br, i] = OB_BILL[k]; return `<button type="button" class="pill ob-pill${hot ? ' hot' : ''}" data-act="obBill" data-k="${k}">${br ? logo(br, 22, 7) : `<span class="ob-pi">${ic(i, 13, 2.2)}</span>`}${nm}${ic('plus', 14, 2.4)}</button>`; };
    const free = (ks) => ks.filter((k) => !OB.bills.some((b) => b.key === k));
    OB.bills.forEach((b, i) => obSeed('o.k.' + i, b.amt));
    const rows = OB.bills.map((b, i) => `<div class="row ob-bill">${b.brand ? logo(b.brand, 36) : itile(b.icon, CAT[b.kind][2], 36)}<div style="flex:1;min-width:0;display:grid;gap:3px"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(b.name)}</b>`
      + `<label class="ob-day">tiap tgl <b>${b.day}</b>${ic('chevron-down', 13, 2.4)}${selectBox('ob.d.' + i, Array.from({ length: 31 }, (_, d) => [d + 1, String(d + 1)]), b.day, 'Tanggal ' + b.name, 'obBillDay')}</label></div>`
      + `<div class="ob-amt">${moneyIn('o.k.' + i, '0', false, 'Nominal ' + b.name)}</div><button type="button" class="x" data-act="obBillDel" data-i="${i}" aria-label="Hapus ${esc(b.name)}">${ic('x', 16, 2.2)}</button></div>`).join('');
    LIVE.obKw = () => { const t = OB.bills.reduce((a, b, i) => a + numIn(val('o.k.' + i, b.amt)), 0); return `<span class="row cap" style="gap:6px">${ic('lock', 14, 2.4, ' style="color:var(--positive)"')}Dikunci tiap bulan</span><b class="num">${rp(t)}</b>`; };
    const hot = free(top), oth = free(rest);
    return wrap(`<div class="onb-body"><div><h1 class="h1">Yang rutin keluar tiap bulan?</h1><p class="sub" style="margin-top:4px">Ini dikunci duluan, jadi jatah harianmu nggak kepake buat bayar ini. Boleh dilewatin dulu.</p></div>`
      + (hot.length ? `<div class="ob-q"><p class="ob-ql">${ic('sparkles', 15, 2.2, ' style="color:var(--brand-text)"')}Paling sering buat situasimu</p><div class="ob-chips">${hot.map((k) => chip(k, true)).join('')}</div></div>` : '')
      + (oth.length ? `<div class="ob-q"><p class="ob-ql">Lainnya</p><div class="ob-chips">${oth.map((k) => chip(k)).join('')}</div></div>` : '')
      + (rows ? `<div class="card" style="display:grid;gap:12px">${rows}<div class="between ob-tot" data-live="obKw">${LIVE.obKw()}</div></div>` : `<div class="empty">${ic('calendar-clock', 20, 2)}<span>Belum ada. Klik yang sesuai di atas, atau <b>lewatin dulu</b> juga boleh.</span></div>`)
      + (OB.bills.length > LIMIT.kewajiban ? obNote(`Paket Gratis nyimpen sampai ${LIMIT.kewajiban} kewajiban. Selama coba Pro 7 hari semuanya kebuka, abis itu yang lewat batas jadi baca-saja.`, 'sparkles') : '')
      + `<p class="cap">Sisa tenor cicilan sama catatan lain bisa dilengkapin nanti di Kewajiban.</p>${obNext(6, OB.bills.length ? 'Lanjut' : 'Lewatin dulu')}</div>`);
  }
  if (n === 6) {
    const on = obCats(), BG = obBudgets();
    const rows = OB_CATG.map(([g, cs]) => `<p class="sec-t" style="padding:6px 4px 0">${GROUP[g][0]}</p><div class="card ob-cats">${cs.map((c) => `<label class="row ob-cat">${tile(c, 36)}<span style="flex:1;min-width:0"><b>${CAT[c][0]}</b><small>${on.includes(c) ? `Saran awal ${rb(BG[c])} sebulan` : 'Nggak dipantau'}${c === 'anak' && OB.anak > 0 && on.includes(c) ? ' · nyala otomatis karena ada anak' : ''}</small></span>${sw(on.includes(c), 'obCat', CAT[c][0], { c })}</label>`).join('')}</div>`).join('');
    return wrap(`<div class="onb-body"><div><h1 class="h1">Kategori yang mau dipantau</h1><p class="sub" style="margin-top:4px">Yang nyala dapet budget sendiri. Angkanya saran awal, nanti bisa digeser di Budget.</p></div>`
      + `<div class="ob-count"><b class="num">${on.length}</b><span class="cap">kategori dipantau</span></div>` + rows
      + obNote('Tagihan, cicilan, sama langganan nggak perlu dipantau di sini. Semuanya udah dikunci di kewajiban.', 'lock') + obNext(7) + '</div>');
  }
  // 7: jatah pertama
  const { T0, J } = obJatah(), v = obVar(), fam = obFam();
  const nm = OB.name ? esc(OB.name) : '';
  const end = v ? `akhir bulan (${dm(addD(J.p.next, -1))})` : `gajian ${dm(J.p.next)}`;
  const glass = (l, val_, s) => `<div class="ob-gl" style="${GLASS}"><span>${l}</span><b class="num">${val_}</b><small>${s}</small></div>`;
  const prof = [{ tetap: 'Gaji tetap', nggak: 'Pemasukan nggak tentu', campur: 'Gaji plus sampingan' }[OB.inc || 'tetap'], OB.tang === 'pasangan' ? (OB.pasKerja ? 'Berdua, sama-sama kerja' : 'Ada pasangan') : 'Sendiri', OB.anak ? `${OB.anak === 3 ? '3+' : OB.anak} anak` : '', { paylater: 'Paylater & cicilan', ortu: 'Kiriman ortu', tagihan: 'Tagihan bulanan', nabung: 'Susah nabung' }[OB.pusing] || ''].filter(Boolean);
  const short = J.locked + J.reserved - J.total;
  const msg = !J.total ? `Saldonya belum diisi, jadi jatahnya masih Rp0. <a href="#mulai-4" data-act="obGo" data-n="4" style="color:#fff;text-decoration:underline">Isi saldo dulu</a>, atau nanti aja di Dompet.`
    : short > 0 ? `Saldo sekarang belum nutup kewajiban sampai ${end}, kurang ${rp(short)}. Nggak apa-apa, nanti kebaca begitu ada uang masuk.`
      : !J.locked ? `Belum ada kewajiban yang jatuh tempo sebelum ${end}, jadi ${rp(J.free)} dibagi rata ${J.p.left} hari.`
        : `Dari ${rp(J.total)} di ${T0.wallets.length} dompet, ${rp(J.locked)} dikunci buat kewajiban sampai ${end}. Sisanya ${rp(J.free)} dibagi rata ${J.p.left} hari.`;
  const tips = [['pencil-line', '#257de0', fam ? 'Abis belanja, ketik aja' : 'Abis jajan, ketik aja', 'Misal "kopi 25rb gopay". Jatahnya langsung kepotong.'], ['sunrise', '#E8590C', 'Tiap pagi jatahnya dihitung ulang', 'Hemat hari ini, besok naik dikit.'], ['bell', '#C2255C', 'Diingetin sebelum jatuh tempo', 'H-3 sama H-1, biar nggak telat.']];
  return wrap(`<div class="onb-body"><div><h1 class="h1">${nm ? `Siap, ${nm}. ` : 'Siap. '}Ini jatah pertamamu.</h1><p class="sub" style="margin-top:4px">Dihitung dari jawabanmu barusan.</p></div>`
    + `<section class="ob-hero" style="background:${BLUE_CARD}">${orn.dots('right:0;top:0', 240, 200)}${orn.rings('right:-64px;top:-70px', 220)}${orn.coin('right:22px;top:20px', 46, -14)}${orn.spark('right:84px;top:74px', 12, '#eac6b8')}`
    + `<div style="position:relative"><p class="ob-l1">Aman ${fam ? 'belanja' : 'jajan'}</p><p class="ob-big num">${rp(Math.max(0, J.left))}</p><p class="ob-l2">hari ini${fam ? ' buat sekeluarga' : ''}${v ? ', dari uang yang udah masuk' : ''}</p></div>`
    + `<div class="ob-gls">${glass('Saldo', rb(J.total), `di ${T0.wallets.length} dompet`)}${glass('Dikunci', rb(J.locked), `${T0.bills.filter((b) => new Date(b.next) < J.p.next).length} kewajiban`)}${glass('Dibagi', `${J.p.left} hari`, v ? `sampai ${dm(addD(J.p.next, -1))}` : 'sampai gajian')}</div>`
    + `<p class="ob-msg">${msg}</p></section>`
    + `<div class="ob-prof"><div class="between"><span class="cap">Disesuaiin buat situasimu</span><a class="brand" href="#mulai-2" data-act="obGo" data-n="2">Ubah</a></div><div class="ob-prof-l">${prof.map((t) => `<span class="pill sm">${esc(t)}</span>`).join('')}</div></div>`
    + `<div class="ob-pro">${stile('sparkles', '#0549ac', 40)}<div><b>Pro aktif 7 hari, tanpa kartu</b><p class="cap">Sampai ${dm(addD(today(), 7))} semua fitur kebuka, termasuk Cek keputusan besar sama biaya asli paylater. Abis itu balik ke Gratis sendiri, datamu tetap aman.</p></div></div>`
    + `<div class="card" style="display:grid;gap:12px">${tips.map(([i, c, t, s]) => `<div class="row" style="gap:12px">${stile(i, c, 36)}<div><b>${t}</b><p class="cap">${s}</p></div></div>`).join('')}</div>`
    + `${btn('Masuk ke Beranda', 'p', { act: 'obDone', icon: 'arrow-right' })}</div>`);
};
ACT.obGo = (el) => { obCollect(); go('mulai-' + el.dataset.n); };
ACT.obSet = (el) => {
  obCollect();
  const k = el.dataset.k, r = el.dataset.v, v = r === 'true' ? true : r === 'false' ? false : /^\d+$/.test(r) ? +r : r;
  OB[k] = v;
  if (k === 'tang' && v === 'sendiri') OB.pasKerja = false;
  if (k === 'anak' && v > 0 && OB.cats && !OB.cats.includes('anak')) OB.cats.push('anak');
  return 'render';
};
ACT.obDay = (el) => { OB.payday = +el.dataset.v; return 'render'; };
ACT.obExtra = (el) => { obCollect(); OB.extraOn = !!el.dataset.v; if (!OB.extraOn) { OB.extra = 0; OB.extraName = ''; delete UI['o.extra']; delete UI['o.xn']; } return 'render'; };
ACT.obSrc = (el) => { const k = el.dataset.k; OB.src = OB.src.includes(k) ? OB.src.filter((x) => x !== k) : [...OB.src, k]; return 'render'; };
ACT.obW = (el) => { obCollect(); const k = el.dataset.v; OB.wallets = OB.wallets.includes(k) ? OB.wallets.filter((x) => x !== k) : [...OB.wallets, k]; return 'render'; };
const obResetBillUI = () => Object.keys(UI).filter((k) => k.startsWith('o.k.')).forEach((k) => delete UI[k]);
ACT.obBill = (el) => { obCollect(); obAddBill(el.dataset.k); obResetBillUI(); return 'render'; };
ACT.obBillDel = (el) => { obCollect(); OB.bills.splice(+el.dataset.i, 1); obResetBillUI(); return 'render'; };
ACT.obBillDay = (el) => { obCollect(); OB.bills[+el.dataset.k.split('.')[2]].day = +el.value; return 'render'; };
ACT.obCat = (el) => { const c = el.dataset.c, cur = obCats(); OB.cats = el.checked ? [...new Set([...cur, c])] : cur.filter((x) => x !== c); return 'render'; };
ACT.obDone = () => {
  obCollect(); S = obBuild(); save(); const nm = OB.name; onbReset();
  go('beranda'); toast(`Siap${nm ? ', ' + esc(nm) : ''}. Pro kebuka 7 hari. Coba catat ${obFamDone() ? 'belanja' : 'jajan'} pertamamu`, null, 'sparkles');
  setTimeout(() => openCatat(), 600);
};
const obFamDone = () => S.profile && (S.profile.tang === 'pasangan' || S.profile.anak > 0);
// buat mockup: isi jawaban onboarding kayak salah satu persona, jatahnya dibikin mirip data contoh
function obPreset(who) {
  const P = PERSONA[who] || PERSONA.raka, pf = P.profile;
  onbReset();
  Object.assign(OB, { name: P.name, email: P.email, signed: true, inc: pf.inc, tang: pf.tang, anak: pf.anak, pasKerja: pf.tang === 'pasangan', pusing: pf.pusing,
    payday: P.variable ? 25 : P.P, income: P.variable ? 0 : P.income, low: P.low || 0, high: P.high || 0, extra: pf.inc === 'campur' ? 2000000 : 0, extraName: pf.inc === 'campur' ? 'Proyek desain' : '',
    wallets: ['bca', 'gopay', 'cash'], bal: { bca: 0, gopay: 265000, cash: 300000 } });
  ({ raka: ['spl', 'krd', 'kos', 'bpjs'], dinda: ['ortu', 'kos', 'pln', 'bpjs'], sekar: ['kos', 'net', 'spot', 'bpjs'], fajar: ['kontrak', 'day', 'bpjsk', 'pln'] }[who] || obBillKeys().top.slice(0, 4)).forEach(obAddBill);
  OB.bills.forEach((b, i) => { b.day = addD(today(), 2 + i * 3).getDate(); });
  const { J } = obJatah();
  OB.bal.bca = Math.max(0, Math.round((P.daily * J.p.left + J.locked - J.total) / 1000) * 1000 + 1000);
  return OB;
}
