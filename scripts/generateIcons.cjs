const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Utility to write a 32-bit uint big endian
function writeUInt32BE(buffer, value, offset) {
  buffer.writeUInt32BE(value, offset);
}

// CRC32 calculation
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) c = 0xedb88320 ^ (c >>> 1);
    else c = c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const buf = Buffer.alloc(8 + len + 4);
  buf.writeUInt32BE(len, 0);
  buf.write(type, 4, 4, 'ascii');
  data.copy(buf, 8);
  const crcVal = crc32(buf.subarray(4, 8 + len));
  buf.writeUInt32BE(crcVal, 8 + len);
  return buf;
}

function generatePNG(size) {
  const width = size;
  const height = size;
  const signature = Buffer.from([139, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type RGBA
  ihdrData[10] = 0; // compression method
  ihdrData[11] = 0; // filter method
  ihdrData[12] = 0; // interlace method
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // Raw RGBA pixels with filter byte (0) per scanline
  const scanlineLen = 1 + width * 4;
  const rawData = Buffer.alloc(height * scanlineLen);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * scanlineLen;
    rawData[rowOffset] = 0; // Filter type None

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Draw a rounded square gradient with indigo/brand colors (Play Store Intelligence)
      const cx = width / 2;
      const cy = height / 2;
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - cy);
      const r = size * 0.42;

      // Distance for rounded rect
      const cornerR = size * 0.15;
      const inRect = dx <= r && dy <= r && (dx <= r - cornerR || dy <= r - cornerR || Math.hypot(dx - (r - cornerR), dy - (r - cornerR)) <= cornerR);

      if (inRect) {
        // Gradient from #4F46E5 (Indigo 600) to #01875F (Play Store Green)
        const t = (x + y) / (width + height);
        const rVal = Math.round(79 * (1 - t) + 1 * t);
        const gVal = Math.round(70 * (1 - t) + 135 * t);
        const bVal = Math.round(229 * (1 - t) + 95 * t);

        // Simple inner icon shape (triangle play / chart bars)
        const innerMargin = size * 0.25;
        if (x >= innerMargin && x <= width - innerMargin && y >= innerMargin && y <= height - innerMargin) {
          // Draw small white chart bar / play accent
          const relX = (x - innerMargin) / (width - 2 * innerMargin);
          const relY = (y - innerMargin) / (height - 2 * innerMargin);

          if (relX > 0.2 && relX < 0.35 && relY > 0.4 && relY < 0.8) {
            // Bar 1
            rawData[pxOffset] = 255;
            rawData[pxOffset + 1] = 255;
            rawData[pxOffset + 2] = 255;
            rawData[pxOffset + 3] = 255;
            continue;
          }
          if (relX > 0.42 && relX < 0.57 && relY > 0.25 && relY < 0.8) {
            // Bar 2
            rawData[pxOffset] = 255;
            rawData[pxOffset + 1] = 255;
            rawData[pxOffset + 2] = 255;
            rawData[pxOffset + 3] = 255;
            continue;
          }
          if (relX > 0.64 && relX < 0.79 && relY > 0.15 && relY < 0.8) {
            // Bar 3
            rawData[pxOffset] = 255;
            rawData[pxOffset + 1] = 255;
            rawData[pxOffset + 2] = 255;
            rawData[pxOffset + 3] = 255;
            continue;
          }
        }

        rawData[pxOffset] = rVal;
        rawData[pxOffset + 1] = gVal;
        rawData[pxOffset + 2] = bVal;
        rawData[pxOffset + 3] = 255;
      } else {
        // Transparent
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
      }
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const iconsDir = path.join(__dirname, '../public/icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

[16, 32, 48, 128].forEach(size => {
  const pngBuf = generatePNG(size);
  fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), pngBuf);
  console.log(`Generated icon${size}.png`);
});
