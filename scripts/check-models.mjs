// Kiểm tra MODEL_MANIFEST: mỗi tên phải có file .glb (theo dir) hoặc fallback tới tên có file.
// fallback: null = chủ đích dùng model thủ tục -> chỉ báo 'PROC', không fail.
import fs from 'fs';
const src = fs.readFileSync('src/core/assets.js', 'utf8');
const re = /^  ([A-Za-z_0-9]+): \{[^}]*?dir: '([a-z]+)'(?:[^}]*?fallback: (null|'?([A-Za-z_0-9]+)'?))?/gm;
const entries = {};
for (const m of src.matchAll(re)) entries[m[1]] = { dir: m[2], fallback: !m[3] || m[3] === 'null' ? null : m[4] };
const dirs = ['buildings', 'nature', 'people', 'animals', 'props', 'islands', ''];
const rawFile = n => dirs.some(d => fs.existsSync(`public/models/${d ? d + '/' : ''}${n}.glb`));
const resolve = (n, depth = 0) => depth > 4 ? null : rawFile(n) ? n : entries[n]?.fallback ? resolve(entries[n].fallback, depth + 1) : null;
let miss = 0;
for (const name of Object.keys(entries)) {
  if (resolve(name)) continue;
  if (entries[name].fallback === null) { console.log('PROC-ONLY', name); continue; }
  console.log('UNRESOLVED', name); miss++;
}
console.log(`${Object.keys(entries).length} manifest entries, unresolved=${miss}`);
if (miss) process.exit(1);
