// Generates the extension's toolbar icons (16/48/128) as valid RGBA PNGs:
// a luminous-blue rounded-square "chip" with antialiased corners on a
// transparent background — on-brand with the Obsidian accent.
//
//   node scripts/gen-icons.mjs
//
// Output: public/icons/icon{16,48,128}.png
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons')

// Gradient: luminous top → brand-blue bottom.
const TOP = { r: 0x3a, g: 0xb0, b: 0xf0 }
const BOTTOM = { r: 0x15, g: 0x5f, b: 0xa5 }

const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'latin1')
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crc])
}

// Signed distance to a rounded box centered at origin; <0 inside.
function roundedBoxSDF(px, py, halfW, halfH, r) {
  const qx = Math.abs(px) - halfW + r
  const qy = Math.abs(py) - halfH + r
  const dx = Math.max(qx, 0)
  const dy = Math.max(qy, 0)
  return Math.min(Math.max(qx, qy), 0) + Math.hypot(dx, dy) - r
}

function makePng(size) {
  const radius = Math.round(size * 0.22)
  const half = size / 2
  const raw = Buffer.alloc(size * (size * 4 + 1))
  let o = 0
  for (let y = 0; y < size; y++) {
    raw[o++] = 0 // filter: none
    const t = y / (size - 1)
    const r = Math.round(TOP.r + (BOTTOM.r - TOP.r) * t)
    const g = Math.round(TOP.g + (BOTTOM.g - TOP.g) * t)
    const b = Math.round(TOP.b + (BOTTOM.b - TOP.b) * t)
    for (let x = 0; x < size; x++) {
      const d = roundedBoxSDF(x + 0.5 - half, y + 0.5 - half, half, half, radius)
      const cov = Math.min(Math.max(0.5 - d, 0), 1) // ~1px antialiased edge
      raw[o++] = r
      raw[o++] = g
      raw[o++] = b
      raw[o++] = Math.round(cov * 255)
    }
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(OUT_DIR, { recursive: true })
for (const size of [16, 48, 128]) {
  const file = join(OUT_DIR, `icon${size}.png`)
  writeFileSync(file, makePng(size))
  console.log(`wrote ${file}`)
}
