// Convert .gltf + .bin -> .glb, nhúng texture png dùng chung vào BIN chunk (GLB tự contain).
// Quét các thư mục khai báo trong DIRS; tên file out = tên gltf (giữ nguyên).
import fs from 'fs';

const root = 'D:/TheGioiGames/public/models/';
const DIRS = ['props', 'islands', 'nature', 'buildings'];
const png = fs.readFileSync(root + 'buildings/hexagons_medieval.png');
const pngPad = Buffer.alloc((4 - (png.length % 4)) % 4);

for (const dir of DIRS) {
  for (const f of fs.readdirSync(root + dir).filter(f => f.endsWith('.gltf'))) {
    const name = f.slice(0, -5);
    const j = JSON.parse(fs.readFileSync(`${root}${dir}/${f}`, 'utf8'));
    const bin = fs.readFileSync(`${root}${dir}/${name}.bin`);
    const headPad = Buffer.alloc((4 - (bin.length % 4)) % 4);
    const buf = Buffer.concat([bin, headPad, png, pngPad]);
    j.buffers = [{ byteLength: buf.length }];
    if (j.images?.length) {
      const bv = (j.bufferViews || []).length;
      j.bufferViews = [...(j.bufferViews || []), { buffer: 0, byteOffset: bin.length + headPad.length, byteLength: png.length }];
      j.images = j.images.map(im => im.uri
        ? { name: im.name, mimeType: im.mimeType || 'image/png', bufferView: bv }
        : im);
      if (j.textures && !j.samplers?.length) j.samplers = [{}]; // sampler mặc định khi gltf thiếu
    }
    let js = Buffer.from(JSON.stringify(j), 'utf8');
    const jPad = (4 - (js.length % 4)) % 4;
    if (jPad) js = Buffer.concat([js, Buffer.alloc(jPad, 0x20)]);
    const bPad = (4 - (buf.length % 4)) % 4;
    const total = 12 + 8 + js.length + 8 + buf.length + bPad;
    const out = Buffer.alloc(total);
    out.writeUInt32LE(0x46546C67, 0); // 'glTF'
    out.writeUInt32LE(2, 4);
    out.writeUInt32LE(total, 8);
    out.writeUInt32LE(js.length, 12);
    out.writeUInt32LE(0x4E4F534A, 16); // 'JSON'
    js.copy(out, 20);
    out.writeUInt32LE(buf.length + bPad, 20 + js.length);
    out.writeUInt32LE(0x004E4942, 24 + js.length); // 'BIN\0'
    buf.copy(out, 28 + js.length);
    fs.writeFileSync(`${root}${dir}/${name}.glb`, out);
    console.log(`${dir}/${name}.glb`, out.length, 'bytes');
  }
}
