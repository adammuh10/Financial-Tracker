'use strict';
// Adegan latar kartu: siluet satu warna (ikut warna kartunya, jadi aman di 5 palet + mode gelap) yang nyeritain isi kartu.
// Contoh: jatah harian = gerobak jajan, kewajiban = struk + gembok, target = papan sasaran, patungan = temen semeja.
// scn(jenis, { tone: 'gelap' (kartu berwarna) | 'terang' (kartu putih), at: 'br' | 'tr' | 'bl', h: tinggi px,
//              st: 'ok' | 'mp' | 'lw' (cuaca ikut kondisi: cerah, berawan, gerimis), d: ilustrasi 3D di pojok, dp: posisi 3D, dw: lebar 3D,
//              band: 1 = pita bawah kartu (kartu dikasih ruang sendiri, kelas scn-band), cls: kelas tambahan, css: style tambahan })
const sR = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const sRR = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const sC = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const sE = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const sStar = (x, y, r) => `M${x} ${y - r}q${r * .15} ${r * .85} ${r} ${r}q${-r * .85} ${r * .15} ${-r} ${r}q${-r * .15} ${-r * .85} ${-r} ${-r}q${r * .85} ${-r * .15} ${r} ${-r}z`;
// p = bidang (lubang pakai evenodd), n = bidang gabungan (nonzero), s = garis
const sP = (d, x = '') => `<path fill-rule="evenodd" d="${d}"${x}/>`;
const sN = (d, x = '') => `<path d="${d}"${x}/>`;
const sS = (d, w = 4, x = '') => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${x}/>`;
const sCloud = (x, y, s) => sN(sC(x, y, 9 * s) + sC(x + 13 * s, y - 6 * s, 12 * s) + sC(x + 27 * s, y, 9 * s) + sRR(x - 9 * s, y - 1 * s, 45 * s, 10 * s, 5 * s));
const sPerson = (x, y, s = 1) => sN(sC(x, y, 9 * s)) + sN(`M${x - 17 * s} ${y + 40 * s}v${-9 * s}a${17 * s} ${17 * s} 0 0 1 ${34 * s} 0v${9 * s}z`);
const sPine = (x, b, h) => { const w = h * .62; return `M${x} ${b - h}L${x + w * .3} ${b - h * .56}H${x - w * .3}Z M${x} ${b - h * .8}L${x + w * .42} ${b - h * .3}H${x - w * .42}Z M${x} ${b - h * .56}L${x + w * .5} ${b - h * .07}H${x - w * .5}Z${sR(x - w * .07, b - h * .08, w * .14, h * .08)}`; };
const sFlake = (x, y, r) => [0, 60, 120].map((a) => { const t = a * Math.PI / 180, dx = (r * Math.cos(t)).toFixed(1), dy = (r * Math.sin(t)).toFixed(1); return `M${x - dx} ${y - dy}L${+x + +dx} ${+y + +dy}`; }).join('');

// tiap adegan: [lebar viewBox, isi]; tinggi viewBox 100, nempel di bawah
const SCN = {
  // jatah harian: tiang lampu, gerobak jajan, kursi, es kopi
  jajan: [212, sP(sR(14, 30, 4, 70)) + sN('M6 32h20l-3-8H9z') + sN(sR(11, 20, 10, 4))
    + sN('M32 42q47-34 94 0z') + sP(sR(77, 42, 3, 16)) + sP(sR(40, 58, 78, 26) + sR(47, 63, 29, 13) + sR(82, 63, 29, 13))
    + sP(sC(56, 90, 9) + sC(56, 90, 3.5)) + sP(sC(102, 90, 9) + sC(102, 90, 3.5)) + sN(sR(118, 62, 18, 4) + sR(132, 62, 3, 32))
    + sN(sR(146, 80, 20, 4) + sR(148, 84, 3, 16) + sR(161, 84, 3, 16)) + sN('M174 62h26l-3 38h-20z') + sN(sR(172, 56, 30, 6)) + sN('M187 56l4-17h3l-4 17z')],
  // kalender + tanda beres + konfeti
  kalender: [222, sP(sR(112, 32, 92, 68) + sR(112, 47, 92, 3) + Array.from({ length: 15 }, (_, i) => sR(120 + (i % 5) * 17, 56 + Math.floor(i / 5) * 13, 11, 8)).join(''))
    + sN(sR(130, 22, 7, 18) + sR(179, 22, 7, 18)) + sP(sC(98, 82, 16) + 'M90 81l5 5 10-11 3 3-13 14-8-8z')
    + sN(sR(30, 30, 9, 4), ' transform="rotate(28 34 32)"') + sN(sR(58, 54, 8, 4), ' transform="rotate(-24 62 56)"') + sN(sR(14, 66, 8, 4), ' transform="rotate(50 18 68)"')
    + sN(sC(64, 22, 3) + sC(22, 46, 2.5) + sC(84, 40, 2)) + sN(sStar(44, 84, 7) + sStar(78, 12, 5))],
  // HP + sinyal (bisa nyatet walau sinyal jelek)
  sinyal: [206, sP(sRR(124, 22, 44, 78, 8) + sRR(129, 32, 34, 56, 3)) + sN(sC(146, 94, 2.6))
    + [14, 28, 42].map((r) => sS(`M${(80 - r * .707).toFixed(1)} ${(92 - r * .707).toFixed(1)}a${r} ${r} 0 0 1 ${(r * 1.414).toFixed(1)} 0`, 6)).join('') + sN(sC(80, 92, 5))
    + sN(sR(178, 84, 6, 16) + sR(187, 74, 6, 26) + sR(196, 62, 6, 38))],
  // struk tagihan + gembok (dikunci duluan)
  struk: [196, sP('M116 22h64v68l-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6z' + sR(126, 34, 44, 4) + sR(126, 44, 32, 4) + sR(126, 54, 40, 4) + sR(126, 70, 22, 6) + sR(156, 70, 14, 6))
    + sP(sRR(66, 62, 38, 30, 5) + sC(85, 74, 4) + sR(83.5, 74, 3, 9)) + sS('M73 62v-8a12 12 0 0 1 24 0v8', 5) + sN(sStar(30, 52, 7))],
  // gunung + bendera di puncak + jalur (kapan lunas, target besar)
  gunung: [262, sN('M0 100L52 60l26 18 40-36 48 58z', ' opacity=".7"') + sN('M120 100l66-56 26 20 50 36z', ' opacity=".7"')
    + sN('M40 100l78-70 34 30 18-12 52 52z') + sN(sR(116, 6, 3, 25)) + sN('M119 6l22 7-22 7z')
    + sS('M54 100C78 88 92 80 100 66S110 44 115 34', 3, ' stroke-dasharray="1 7"') + sN(sStar(196, 24, 7) + sStar(222, 46, 4))],
  // papan sasaran + panah
  sasaran: [210, sP(sC(126, 60, 36) + sC(126, 60, 27) + sC(126, 60, 18) + sC(126, 60, 9)) + sS('M110 94l-8 6M142 94l8 6', 4)
    + sS('M126 60L184 16', 4) + sS('M184 16l2-12M184 16l12-2', 4) + sN(sStar(60, 30, 8) + sStar(196, 60, 5)) + sN(sStar(40, 70, 5))],
  // koin jatuh + tumpukan koin
  koin: [222, sN(sR(120, 64, 48, 36)) + sN(sE(144, 64, 24, 7)) + sP(sR(120, 73, 48, 2) + sR(120, 83, 48, 2) + sR(120, 93, 48, 2))
    + sN(sR(176, 78, 40, 22)) + sN(sE(196, 78, 20, 6)) + sP(sR(176, 88, 40, 2))
    + sP(sE(86, 36, 11, 13) + sE(86, 36, 6, 8)) + sP(sE(56, 64, 9, 11) + sE(56, 64, 5, 7)) + sP(sE(100, 78, 8, 9) + sE(100, 78, 4, 5))
    + sN(sStar(46, 24, 7) + sStar(116, 30, 5))],
  // temen semeja + gelembung chat (patungan, grup, berdua)
  orang: [244, sPerson(96, 44) + sPerson(136, 38, 1.08) + sPerson(178, 44) + sPerson(214, 50, .86)
    + sN(sR(64, 82, 172, 6) + sR(76, 88, 4, 12) + sR(220, 88, 4, 12))
    + sP(sRR(14, 26, 44, 26, 9) + sC(26, 39, 2.6) + sC(36, 39, 2.6) + sC(46, 39, 2.6)) + sN('M24 52l-4 11 13-11z')],
  // timbangan + tas belanja + label harga (cek dulu sebelum beli)
  timbangan: [244, sN('M118 100h54l-8-10h-38z') + sN(sR(143, 28, 4, 64)) + sN(sC(145, 26, 5)) + sN(sR(95, 31, 100, 4), ' transform="rotate(-6 145 33)"')
    + sS('M100 38L90 64M100 38l10 26M190 28l-10 26M190 28l10 26', 2) + sN('M82 64h36a18 9 0 0 1-36 0z') + sN('M172 54h36a18 9 0 0 1-36 0z')
    + sP(sRR(20, 62, 40, 38, 3)) + sS('M30 62v-6a10 10 0 0 1 20 0v6', 4) + sP('M210 72l14-14h16v16l-14 14z' + sC(232, 66, 2.6))],
  // jalan berliku ke kantor (sampai gajian)
  jalan: [302, sN('M0 100C40 80 80 88 120 76S200 62 240 70 302 66 302 66V100z', ' opacity=".7"')
    + sS('M0 98C70 92 110 84 150 76S230 62 262 58', 12) + sS('M0 98C70 92 110 84 150 76S230 62 262 58', 2, ' stroke-dasharray="6 9"')
    + sN(sR(70, 80, 3, 12) + sRR(66, 74, 11, 8, 2)) + sN(sR(176, 62, 3, 10) + sRR(172, 56, 11, 8, 2))
    + sP(sR(262, 22, 34, 78) + Array.from({ length: 15 }, (_, i) => sR(266 + (i % 3) * 10, 28 + Math.floor(i / 3) * 12, 6, 7)).join('')) + sN(sR(277, 6, 2, 16)) + sN('M279 6l16 5-16 5z')],
  // mahkota + berlian (Pro)
  mahkota: [232, sP('M100 84l-8-44 26 20 26-34 26 34 26-20-8 44z' + sC(144, 70, 5) + sC(121, 74, 4) + sC(167, 74, 4)) + sN(sRR(98, 87, 92, 10, 3))
    + sP('M28 64l12-14h26l12 14-25 30z' + 'M43 64l10 18 10-18z') + sN(sStar(84, 30, 8) + sStar(210, 36, 6) + sStar(20, 34, 5))],
  // gedung kota + Monas (umum)
  kota: [262, sN(sR(0, 58, 26, 42) + sR(30, 40, 20, 60) + sR(54, 64, 28, 36) + sR(150, 50, 24, 50) + sR(178, 62, 30, 38) + sR(212, 36, 20, 64) + sR(236, 56, 26, 44), ' opacity=".7"')
    + sN('M110 22h8l3 50h-14z') + sN('M114 8q6 7 0 14q-6-7 0-14z') + sN('M106 22h16l-3 4h-10z') + sN(sR(96, 72, 36, 8)) + sP(sR(86, 80, 56, 20) + sR(108, 88, 12, 12))
    + sN(sC(70, 88, 9) + sR(69, 88, 2, 12)) + sN(sC(196, 90, 8) + sR(195, 90, 2, 10))],
  // musim: Natal & tahun baru
  natal: [248, sN(sPine(150, 100, 74) + sPine(186, 100, 96) + sPine(222, 100, 62) + sPine(120, 100, 48))
    + sS(sFlake(60, 26, 7) + sFlake(96, 52, 5) + sFlake(30, 64, 4), 2)],
  // musim: Lebaran (masjid, ketupat)
  lebaran: [252, sP(sR(104, 60, 72, 40) + 'M132 100V86a8 8 0 0 1 16 0v14z') + sN('M110 60a30 30 0 0 1 60 0z') + sN(sStar(140, 20, 6))
    + sN(sR(84, 40, 8, 60) + 'M82 40h12l-6-14z') + sN(sR(188, 40, 8, 60) + 'M186 40h12l-6-14z')
    + sP('M40 58l18-18 18 18-18 18z' + 'M58 47l11 11-11 11-11-11z') + sS('M58 76v14M54 76l-4 12M62 76l4 12', 2) + sN(sStar(226, 30, 6))],
  // musim: masuk sekolah
  sekolah: [252, sP('M90 100V56l60-26 60 26v44z' + sR(140, 76, 20, 24) + sR(104, 64, 18, 14) + sR(178, 64, 18, 14) + sC(150, 52, 7)) + sN(sR(228, 22, 3, 78)) + sN('M231 22h20v12h-20z')
    + sP(sRR(28, 62, 34, 38, 9) + sRR(35, 80, 20, 12, 3)) + sS('M38 62v-5a7 7 0 0 1 14 0v5', 3)],
};
// cuaca di atas adegan, ikut kondisi kartu
const SKY = {
  ok: sN(sC(150, 16, 9)) + sS([0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const t = a * Math.PI / 180; return `M${(150 + 13 * Math.cos(t)).toFixed(1)} ${(16 + 13 * Math.sin(t)).toFixed(1)}L${(150 + 17 * Math.cos(t)).toFixed(1)} ${(16 + 17 * Math.sin(t)).toFixed(1)}`; }).join(''), 2.6) + sCloud(176, 22, .55),
  mp: sN(sC(144, 14, 9)) + sCloud(150, 20, .85) + sCloud(188, 12, .5),
  lw: sCloud(132, 14, .85) + sCloud(176, 18, .7) + sS('M134 32l-4 8M148 32l-4 8M162 32l-4 8M180 36l-4 8M194 36l-4 8', 2.4),
};
const SCN_MUSIM = { lebaran: 'lebaran', ramadan: 'lebaran', iduladha: 'lebaran', natal: 'natal', sekolah: 'sekolah' };
function scn(k, o = {}) {
  const S0 = SCN[k]; if (!S0) return '';
  const [w, body] = S0, sky = o.st && SKY[o.st] ? SKY[o.st] : '', vh = sky ? 140 : 100;
  const g = sky ? `<g transform="translate(0 40)">${body}</g><g transform="translate(${w - 212} 0)">${sky}</g>` : body;
  const st = `aspect-ratio:${w}/${vh}${o.h ? `;--sh:${o.h}px` : ''}`;
  const d = o.d ? ilu(o.d, o.dw || 56, { cls: `scn-d ${o.dp || 'br'}` }) : '';
  const gr = o.band ? '<svg class="scn-g" viewBox="0 0 400 24" preserveAspectRatio="none"><path d="M0 13C70 3 120 4 180 11S310 22 400 7V24H0z"/></svg>' : '';
  return `<div class="scn ${o.tone === 'terang' ? 'terang' : 'gelap'} scn-${k}${o.band ? ' band' : ''}${o.cls ? ' ' + o.cls : ''}"${o.css ? ` style="${o.css}"` : ''} aria-hidden="true">${gr}<svg class="s-${o.at || 'br'}" viewBox="0 0 ${w} ${vh}" preserveAspectRatio="xMaxYMax meet" style="${st}">${g}</svg>${d}</div>`;
}
