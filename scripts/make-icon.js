// Generates build/icon.png (512x512): rounded gradient tile with a white G. Pure Node, no dependencies.
const fs = require('fs');
const zlib = require('zlib');
const S = 512;
const buf = Buffer.alloc(S * (S * 4 + 1));
const crcT = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function crc(b) { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
}
function cov(d) { return Math.max(0, Math.min(1, d + 0.5)); }
for (let y = 0; y < S; y++) {
  buf[y * (S * 4 + 1)] = 0;
  for (let x = 0; x < S; x++) {
    const o = y * (S * 4 + 1) + 1 + x * 4;
    const m = 24, r = 112;
    const qx = Math.abs(x + 0.5 - S / 2) - (S / 2 - m - r), qy = Math.abs(y + 0.5 - S / 2) - (S / 2 - m - r);
    const sd = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    const a = cov(-sd);
    const t = (x + y) / (2 * S);
    let R = 0, G = Math.round(162 + 38 * t), B = Math.round(255 - 172 * t);
    const dx = x + 0.5 - 256, dy = y + 0.5 - 262;
    const rad = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const ring = Math.min(rad - 112, 178 - rad);
    let gm = cov(ring);
    if (ang > -50 && ang < 4) gm = 0;
    const bar = Math.min(dx - 4, 176 - dx, dy + 14, 36 - dy);
    gm = Math.max(gm, cov(bar));
    R = Math.round(R + (255 - R) * gm); G = Math.round(G + (255 - G) * gm); B = Math.round(B + (255 - B) * gm);
    buf[o] = R; buf[o + 1] = G; buf[o + 2] = B; buf[o + 3] = Math.round(a * 255);
  }
}
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(buf, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
fs.mkdirSync('build', { recursive: true });
fs.writeFileSync('build/icon.png', png);
console.log('build/icon.png written', png.length, 'bytes');
