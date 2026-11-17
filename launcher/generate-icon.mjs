import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_ICON = path.join(__dirname, 'minhaia.ico');
const SIZE = 64;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function roundedRectSDF(px, py, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(px - cx) - (halfW - radius);
  const qy = Math.abs(py - cy) - (halfH - radius);
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - radius;
}

function blendPixel(buf, idx, r, g, b, alpha) {
  const a = clamp(alpha, 0, 1);
  if (a <= 0) return;
  const inv = 1 - a;
  const curB = buf[idx];
  const curG = buf[idx + 1];
  const curR = buf[idx + 2];
  const curA = buf[idx + 3] / 255;

  const outA = a + curA * inv;
  if (outA <= 0) return;
  buf[idx] = Math.round((b * a + curB * curA * inv) / outA);
  buf[idx + 1] = Math.round((g * a + curG * curA * inv) / outA);
  buf[idx + 2] = Math.round((r * a + curR * curA * inv) / outA);
  buf[idx + 3] = Math.round(outA * 255);
}

function buildIconBuffer() {
  const xorSize = SIZE * SIZE * 4;
  const andRowBytes = Math.ceil(SIZE / 32) * 4;
  const andSize = andRowBytes * SIZE;
  const dibHeaderSize = 40;
  const imageBytes = dibHeaderSize + xorSize + andSize;

  const buffer = Buffer.alloc(6 + 16 + imageBytes);

  // ICONDIR (6 bytes)
  buffer.writeUInt16LE(0, 0); // Reserved
  buffer.writeUInt16LE(1, 2); // Type: 1 = ICO
  buffer.writeUInt16LE(1, 4); // Image count: 1

  // ICONDIRENTRY (16 bytes)
  buffer.writeUInt8(SIZE, 6); // Width
  buffer.writeUInt8(SIZE, 7); // Height
  buffer.writeUInt8(0, 8); // Color count
  buffer.writeUInt8(0, 9); // Reserved
  buffer.writeUInt16LE(1, 10); // Planes
  buffer.writeUInt16LE(32, 12); // Bits per pixel
  buffer.writeUInt32LE(imageBytes, 14); // Bytes in resource
  buffer.writeUInt32LE(22, 18); // Offset of image data

  // BITMAPINFOHEADER (40 bytes)
  const dibOffset = 22;
  buffer.writeUInt32LE(dibHeaderSize, dibOffset);
  buffer.writeInt32LE(SIZE, dibOffset + 4);
  buffer.writeInt32LE(SIZE * 2, dibOffset + 8); // XOR + AND height
  buffer.writeUInt16LE(1, dibOffset + 12); // Planes
  buffer.writeUInt16LE(32, dibOffset + 14); // BPP
  buffer.writeUInt32LE(0, dibOffset + 16); // BI_RGB
  buffer.writeUInt32LE(xorSize + andSize, dibOffset + 20);

  const xorOffset = dibOffset + dibHeaderSize;
  const andOffset = xorOffset + xorSize;

  const nodes = [
    [18, 22],
    [18, 42],
    [32, 14],
    [32, 50],
    [46, 22],
    [46, 42],
  ];
  const center = [32, 32];
  const edges = [
    [nodes[0], nodes[2]],
    [nodes[0], center],
    [nodes[1], center],
    [nodes[1], nodes[3]],
    [nodes[2], nodes[4]],
    [center, nodes[4]],
    [center, nodes[5]],
    [nodes[3], nodes[5]],
    [nodes[2], nodes[3]],
  ];

  // Desenho de cima para baixo convertido para armazenamento bottom-up do DIB
  for (let y = 0; y < SIZE; y += 1) {
    const dibY = SIZE - 1 - y;
    for (let x = 0; x < SIZE; x += 1) {
      const px = x + 0.5;
      const py = y + 0.5;
      const idx = xorOffset + (dibY * SIZE + x) * 4;

      // Fundo arredondado Obsidian (#08090c)
      const bgDist = roundedRectSDF(px, py, 32, 32, 30, 30, 11);
      const bgAlpha = clamp(0.8 - bgDist, 0, 1);
      if (bgAlpha > 0) {
        blendPixel(buffer, idx, 8, 9, 12, bgAlpha);
      }

      // Moldura fina Ouro (#c59b27)
      const borderDist = Math.abs(roundedRectSDF(px, py, 32, 32, 26.5, 26.5, 8.5));
      const borderAlpha = clamp(1.15 - borderDist, 0, 1) * 0.55;
      if (borderAlpha > 0 && bgAlpha > 0) {
        blendPixel(buffer, idx, 197, 155, 39, borderAlpha);
      }

      // Conexões Sinápticas
      for (const [a, b] of edges) {
        const d = distToSegment(px, py, a[0], a[1], b[0], b[1]);
        if (d < 2.0) {
          const lineAlpha = clamp(1.4 - d, 0, 1) * 0.72;
          blendPixel(buffer, idx, 197, 155, 39, lineAlpha);
        }
      }

      // Neurônios periféricos
      for (const [nx, ny] of nodes) {
        const d = Math.hypot(px - nx, py - ny);
        if (d < 4.5) {
          const fillA = clamp(3.6 - d, 0, 1);
          blendPixel(buffer, idx, 14, 16, 23, fillA);
          const ringA = clamp(1.3 - Math.abs(d - 3.1), 0, 1);
          blendPixel(buffer, idx, 197, 155, 39, ringA);
        }
      }

      // Núcleo Central (#d4af37)
      const cDist = Math.hypot(px - center[0], py - center[1]);
      if (cDist < 7.2) {
        const bgCoreA = clamp(6.5 - cDist, 0, 1);
        blendPixel(buffer, idx, 8, 9, 12, bgCoreA);
        const ringCoreA = clamp(1.4 - Math.abs(cDist - 5.6), 0, 1);
        blendPixel(buffer, idx, 212, 175, 55, ringCoreA);
        const dotCoreA = clamp(2.8 - cDist, 0, 1);
        blendPixel(buffer, idx, 197, 155, 39, dotCoreA);
      }

      // AND Mask (1 = transparente)
      if (buffer[idx + 3] < 20) {
        const byteIndex = andOffset + dibY * andRowBytes + Math.floor(x / 8);
        const bitMask = 1 << (7 - (x % 8));
        buffer[byteIndex] |= bitMask;
      }
    }
  }

  return buffer;
}

fs.mkdirSync(__dirname, { recursive: true });
fs.writeFileSync(OUT_ICON, buildIconBuffer());
console.log('[MinhaIA Icon] Gerado com sucesso:', OUT_ICON);
