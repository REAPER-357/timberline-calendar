// Copies bundled libraries from node_modules into www/assets/libs so the app never loads them from a CDN.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const libs = [{ from: 'node_modules/xlsx/dist/xlsx.full.min.js', to: 'www/assets/libs/xlsx.full.min.js' }];
mkdirSync(join(root, 'www', 'assets', 'libs'), { recursive: true });
for (const { from, to } of libs) {
  const src = join(root, from);
  if (!existsSync(src)) { console.error(`Missing ${from}. Run: npm install`); process.exit(1); }
  copyFileSync(src, join(root, to));
  console.log(`copy-libs: ${to}`);
}
