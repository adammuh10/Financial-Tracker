// Build website Gaboncosplis: src/ -> dist/
// Semua CSS digabung jadi satu file, semua JS jadi satu file (urutannya sama persis kayak di index.html),
// diperkecil pakai esbuild, nama file dikasih hash isi biar cache browser aman tiap rilis.
// Pakai: npm run build
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// --contoh: versi buat dicoba, langsung masuk pakai data contoh (hasilnya di dist-contoh/)
const CONTOH = process.argv.includes('--contoh');
const SRC = 'src', OUT = CONTOH ? 'dist-contoh' : 'dist';
const html = readFileSync(join(SRC, 'index.html'), 'utf8');
const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
const js = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

// CSS: url() di tiap file relatif ke src/, jadi hasil gabungannya ditaruh di root dist/ juga
const cssAll = css.map((f) => `/* ${f} */\n` + readFileSync(join(SRC, f), 'utf8')).join('\n');
const cssMin = (await transform(cssAll, { loader: 'css', minify: true })).code;
const cssName = `app.${hash(cssMin)}.css`;
writeFileSync(join(OUT, cssName), cssMin);

// JS: script biasa (bukan modul) yang saling pakai variabel global, jadi cukup digabung berurutan.
// Hampir semua file pakai 'use strict', jadi satu 'use strict' di paling atas berlaku buat semuanya.
const jsAll = "'use strict';\n" + js.map((f) => `/* ${f} */\n` + readFileSync(join(SRC, f), 'utf8') + '\n;').join('\n');
const jsMin = (await transform(jsAll, { loader: 'js', minify: true, legalComments: 'none' })).code;
const jsName = `app.${hash(jsMin)}.js`;
writeFileSync(join(OUT, jsName), jsMin);

// file lain yang dipanggil langsung: font, gambar latar, logo, pustaka yang dimuat pas butuh
for (const f of readdirSync(SRC)) if (/\.(webp|svg|png|ico|txt|webmanifest)$/.test(f)) cpSync(join(SRC, f), join(OUT, f));
cpSync(join(SRC, 'fonts'), join(OUT, 'fonts'), { recursive: true });
cpSync(join(SRC, 'ilus'), join(OUT, 'ilus'), { recursive: true }); // ilustrasi 3D
mkdirSync(join(OUT, 'vendor'), { recursive: true });
cpSync(join(SRC, 'vendor/LICENSES.txt'), join(OUT, 'vendor/LICENSES.txt'));
await build({ entryPoints: [join(SRC, 'vendor/html-to-image.js')], outfile: join(OUT, 'vendor/html-to-image.js'), minify: true, bundle: false, logLevel: 'silent' });

// index.html: daftar <link>/<script> diganti satu file hasil build
let out = html
  .replace(/(<link rel="stylesheet" href="[^"]+">\n)+/, `<link rel="stylesheet" href="${cssName}">\n`)
  .replace(/(<script src="[^"]+"><\/script>\n)+/, `${CONTOH ? '<script>window.GB_CONTOH = 1</script>\n' : ''}<script src="${jsName}"></script>\n`);
writeFileSync(join(OUT, 'index.html'), out);
// 404: hosting statis yang nggak kenal hash route tetap balik ke aplikasi
writeFileSync(join(OUT, '404.html'), out);

const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + ' KB';
console.log(`dist/${cssName}  ${kb(cssMin)}  (${css.length} file)`);
console.log(`dist/${jsName}  ${kb(jsMin)}  (${js.length} file)`);
if (!existsSync(join(OUT, 'logo.svg'))) console.warn('logo.svg nggak ketemu');
