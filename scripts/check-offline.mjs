// Fails the build if www/ still loads anything over http(s). Vendored libs in assets/libs are skipped.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');
const rules = [
  [/<script[^>]+src=["']https?:/i, 'script from the network'],
  [/<link[^>]+href=["']https?:/i, 'stylesheet/link from the network'],
  [/<img[^>]+src=["']https?:/i, 'image from the network'],
  [/@import\s+(url\()?["']?https?:/i, 'CSS @import from the network'],
  [/url\(\s*["']?https?:/i, 'CSS url() from the network'],
  [/\bfrom\s+["']https?:/i, 'ES import from the network'],
  [/\bimport\(\s*["']https?:/i, 'dynamic import from the network'],
  [/\bimportScripts\(\s*["']https?:/i, 'importScripts from the network'],
  [/\bfetch\(\s*["'`]https?:/i, 'fetch() to a fixed URL'],
  [/cdn\.tailwindcss|font-?awesome|fonts\.googleapis|unpkg\.com|cdn\.jsdelivr|cdnjs\.cloudflare/i, 'CDN host']
];
const walk = d => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return relative(www, p).replace(/\\/g, '/') === 'assets/libs' ? [] : walk(p);
  return /\.(html|css|js|mjs|json|webmanifest)$/i.test(n) ? [p] : [];
});
let bad = 0;
for (const f of walk(www)) {
  const lines = readFileSync(f, 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const [re, why] of rules) if (re.test(line)) { console.error(`${relative(root, f)}:${i + 1}  ${why}`); bad++; }
  });
}
if (bad) { console.error(`check-offline: ${bad} network load(s) found`); process.exit(1); }
console.log('check-offline: OK, nothing in www/ loads from the network');
