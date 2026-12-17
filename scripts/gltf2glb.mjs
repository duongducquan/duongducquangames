// Convert .gltf + .bin -> .glb (one-off for KayKit buildings)
import fs from 'fs';

const dir = 'D:/TheGioiGames/public/models/';
const names = ['home_A', 'home_B', 'tavern', 'market', 'tower_A'];

for (const name of names) {
  const j = JSON.parse(fs.readFileSync(dir + name + '.gltf', 'utf8'));
  // buffer tro ve chunk BIN cua glb
  const bin = fs.readFileSync(dir + name + '.bin');
  j.buffers = j.buffers.map(b => ({ byteLength: bin.length }));
  let js = Buffer.from(JSON.stringify(j), 'utf8');
  const jPad = (4 - (js.length % 4)) % 4;
  if (jPad) js = Buffer.concat([js, Buffer.alloc(jPad, 0x20)]);
  const bPad = (4 - (bin.length % 4)) % 4;
  const total = 12 + 8 + js.length + 8 + bin.length + bPad;
  const out = Buffer.alloc(total);
  out.writeUInt32LE(0x46546C67, 0); // 'glTF'
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(total, 8);
  out.writeUInt32LE(js.length, 12);
  out.writeUInt32LE(0x4E4F534A, 16); // 'JSON'
  js.copy(out, 20);
  out.writeUInt32LE(bin.length + bPad, 20 + js.length);
  out.writeUInt32LE(0x004E4942, 24 + js.length); // 'BIN\0'
  bin.copy(out, 28 + js.length);
  const short = name.toLowerCase();
  fs.writeFileSync(dir + short + '.glb', out);
  console.log(short + '.glb', out.length, 'bytes');
}
