// Compiles Tailwind (v3) into www/css/app.css. No CDN.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
if (!existsSync(cli)) {
  console.error('tailwindcss is not installed. Run: npm install');
  process.exit(1);
}
mkdirSync(join(root, 'www', 'css'), { recursive: true });
const r = spawnSync(process.execPath, [cli, '-c', 'tailwind.config.cjs', '-i', 'src/tailwind.css', '-o', 'www/css/app.css', '--minify'], { cwd: root, stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log('build-css: www/css/app.css written');
