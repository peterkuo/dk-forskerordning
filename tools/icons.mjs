// Bespoke geometric icon for DK Expat Tax 32.84% (Nordic cross + clean % proportion).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.046;
  const ringOuter = n * 0.115;
  const ringInner = n * 0.055;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Subtle Nordic cross background band
      const isCross = (Math.abs(u - n * 0.36) < n * 0.045 || Math.abs(v - n * 0.5) < n * 0.045);
      // Bold clean "%" glyph centered
      const slashDist = distToSegment(u, v, n * 0.71, n * 0.27, n * 0.29, n * 0.73);
      const dTop = Math.hypot(u - n * 0.33, v - n * 0.33);
      const dBot = Math.hypot(u - n * 0.67, v - n * 0.67);
      const isPct = slashDist <= stroke ||
        (dTop <= ringOuter && dTop >= ringInner) ||
        (dBot <= ringOuter && dBot >= ringInner);
      const color = isPct ? 0xf5f3ec : (isCross ? 0x36624f : 0x2c5242);
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
