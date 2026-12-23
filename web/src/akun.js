/* Gaboncosplis: akun, sesi, dan tempat nyimpen data.
   Tahap 1: akun sama datanya kesimpen di browser ini (localStorage). Kata sandi nggak pernah disimpen polos,
   cuma hasil PBKDF2-SHA256 + garam acak. Tahap 2 tinggal ganti isi STORE + fungsi akun* ke API server,
   halaman-halamannya nggak perlu diubah. */
'use strict';

const STORE = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* mode privat */ } },
};
const AKEY = { users: 'gb-akun-v1', sesi: 'gb-sesi-v1', pref: 'gb-tampilan-v1', data: (id) => 'gb-data-v1:' + id, rayakan: 'gb-rayakan-v1' };
const DEMO_ID = 'contoh';
let SESI = null; // { id, demo?, back? } — back: id akun yang lagi "nengok" data contoh
const loggedIn = () => !!SESI;
const isDemo = () => !!(SESI && SESI.demo);

const normEmail = (e) => String(e || '').trim().toLowerCase();
const akunList = () => STORE.get(AKEY.users) || {};
const akunCari = (email) => akunList()[normEmail(email)] || null;
function prefGet() { return STORE.get(AKEY.pref) || {}; }
function prefSet(p) { STORE.set(AKEY.pref, Object.assign(prefGet(), p)); }

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function pwHash(pw, salt, iter = 210000) {
  if (!(window.crypto && crypto.subtle)) throw new Error('crypto');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: iter }, key, 256);
  return hex(bits);
}
const randHex = (n = 16) => hex(crypto.getRandomValues(new Uint8Array(n)));

function sesiPakai(s) {
  if (SESI && SESI.demo && !(s && s.demo)) STORE.del(AKEY.data(DEMO_ID)); // data contoh dibuang begitu keluar dari situ
  SESI = s; if (s) STORE.set(AKEY.sesi, s); else STORE.del(AKEY.sesi);
}
// akun baru: langsung masuk, datanya mulai kosong dari onboarding
async function akunDaftar(name, email, pw, promo) {
  const e = normEmail(email), list = akunList();
  if (list[e]) return { err: 'm.email', msg: 'Email ini udah kedaftar di browser ini. Coba masuk aja.' };
  const salt = randHex(), id = 'u' + randHex(8);
  list[e] = { id, email: e, name, salt, iter: 210000, hash: await pwHash(pw, salt), promo: !!promo, created: new Date().toISOString() };
  if (!STORE.set(AKEY.users, list)) return { err: 'm.email', msg: 'Browser ini nggak ngizinin nyimpen data. Coba matiin mode privat dulu.' };
  sesiPakai({ id, email: e });
  return { ok: true, id };
}
async function akunMasuk(email, pw) {
  const a = akunCari(email);
  if (!a) return { err: 'm.email', msg: 'Email ini belum kedaftar di browser ini. Daftar dulu yuk.' };
  if ((await pwHash(pw, a.salt, a.iter)) !== a.hash) return { err: 'm.pw', msg: 'Kata sandinya belum pas. Coba lagi ya.' };
  sesiPakai({ id: a.id, email: a.email });
  return { ok: true, id: a.id };
}
function akunKeluar() { sesiPakai(null); }
// hapus akun: catatan akun + semua datanya dibuang dari browser ini
function akunHapus() {
  if (!SESI || SESI.demo) { sesiPakai(null); return; }
  const list = akunList();
  for (const [e, a] of Object.entries(list)) if (a.id === SESI.id) delete list[e];
  STORE.set(AKEY.users, list); STORE.del(AKEY.data(SESI.id)); sesiPakai(null);
}
function akunGanti(f, v) { // nama/email di catatan akun ikut diganti pas diubah di halaman Akun
  if (!SESI || SESI.demo) return true;
  const list = akunList(), cur = Object.values(list).find((a) => a.id === SESI.id); if (!cur) return true;
  if (f === 'email') {
    const e = normEmail(v); if (e === cur.email) return true;
    if (list[e]) return false;
    delete list[cur.email]; cur.email = e; list[e] = cur; SESI.email = e; STORE.set(AKEY.sesi, SESI);
  } else cur[f] = v;
  STORE.set(AKEY.users, list); return true;
}
// data contoh: sesi terpisah, data akun asli nggak kesentuh sama sekali
function demoMulai(who) {
  const back = SESI && !SESI.demo ? SESI.id : (SESI && SESI.back) || null;
  const p = prefGet();
  sesiPakai({ id: DEMO_ID, demo: true, back });
  S = sample(who); S.onboarded = true; S.theme = p.theme || S.theme; S.pal = p.pal || S.pal; save();
}
function demoBalik() {
  const back = SESI && SESI.back, a = back && Object.values(akunList()).find((x) => x.id === back);
  STORE.del(AKEY.data(DEMO_ID));
  sesiPakai(a ? { id: a.id, email: a.email } : null);
  load();
  return !!a;
}
// nama + email akun buat ngisi onboarding
function akunNow() { if (!SESI || SESI.demo) return null; return Object.values(akunList()).find((a) => a.id === SESI.id) || null; }
