// Copies only the Blockly assets the app actually loads from node_modules into
// vendor/blockly/, which is the directory the web server serves. Keeping a small
// curated copy (instead of serving all of node_modules) shrinks the deployed
// surface to exactly blockly.min.js, the English messages, and the media sprites.
import { existsSync, mkdirSync, rmSync, copyFileSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'blockly');
const dest = join(root, 'vendor', 'blockly');

if (!existsSync(src)) {
  console.error('blockly not found in node_modules. Run `npm install` first.');
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(join(dest, 'msg'), { recursive: true });

copyFileSync(join(src, 'blockly.min.js'), join(dest, 'blockly.min.js'));
copyFileSync(join(src, 'msg', 'en.js'), join(dest, 'msg', 'en.js'));
cpSync(join(src, 'media'), join(dest, 'media'), { recursive: true });

console.log('Vendored Blockly into vendor/blockly/');
