import { PhotonImage } from '@cf-wasm/photon'

export const maxBytes = 5_000_000
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp']

function check(ok) {
  if (!ok) throw new Error('Invalid image')
}

function dimensions(width, height) {
  check(width > 0 && height > 0 && width <= 2048 && height <= 2048 && width * height <= 1048576)
  return [width, height]
}

function png(view) {
  check(view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a)
  check(view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452)
  const size = dimensions(view.getUint32(16), view.getUint32(20))
  let data = false
  for (let pos = 33, n = 0; n < 1024; n++) {
    const length = view.getUint32(pos)
    const type = view.getUint32(pos + 4)
    pos += length + 12
    check(pos <= view.byteLength)
    // Reject animation, repeated headers and compressed metadata.
    check(![0x6163544c, 0x49484452, 0x69434350, 0x7a545874, 0x69545874].includes(type))
    if (type === 0x49444154) data = true
    if (type === 0x49454e44) {
      check(data && length === 0 && pos === view.byteLength && view.getUint32(pos - 4) === 0xae426082)
      return size
    }
  }
  throw new Error('Invalid PNG')
}

function jpeg(view) {
  check(view.getUint16(0) === 0xffd8 && view.getUint16(view.byteLength - 2) === 0xffd9)
  let size
  for (let pos = 2, n = 0; n < 256; n++) {
    check(view.getUint8(pos++) === 255)
    const marker = view.getUint8(pos++)
    const length = view.getUint16(pos)
    check(length >= 2 && pos + length <= view.byteLength)
    if (marker === 0xda) {
      check(size && pos + length < view.byteLength - 2)
      return size
    }
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      check(!size && length >= 11 && view.getUint8(pos + 2) === 8)
      size = dimensions(view.getUint16(pos + 5), view.getUint16(pos + 3))
    } else {
      check(marker >= 0xe0 || [0xdb, 0xc4, 0xdd].includes(marker))
    }
    pos += length
  }
  throw new Error('Invalid JPEG')
}

function webp(view) {
  check(view.getUint32(0) === 0x52494646 && view.getUint32(8) === 0x57454250)
  check(view.getUint32(4, true) === view.byteLength - 8)
  let canvas, size
  for (let pos = 12, n = 0; pos < view.byteLength && n < 32; n++) {
    const type = view.getUint32(pos)
    const length = view.getUint32(pos + 4, true)
    const start = pos + 8
    pos = start + length + (length % 2)
    check(pos <= view.byteLength && (n < 31 || pos === view.byteLength))
    if (type === 0x56503858) { // VP8X
      check(!n && length === 10 && !(view.getUint8(start) & 2))
      canvas = dimensions(1 + (view.getUint32(start + 4, true) & 0xffffff),
        1 + (view.getUint32(start + 6, true) >>> 8))
    } else if (type === 0x5650384c) { // VP8L
      check(!size && length > 5 && view.getUint8(start) === 47)
      const bits = view.getUint32(start + 1, true)
      size = dimensions(1 + (bits & 16383), 1 + ((bits >>> 14) & 16383))
    } else if (type === 0x56503820) { // VP8
      check(!size && length > 10 && (view.getUint32(start + 2) & 0xffffff) === 0x9d012a)
      size = dimensions(view.getUint16(start + 6, true) & 16383, view.getUint16(start + 8, true) & 16383)
    } else {
      check(canvas && [0x414c5048, 0x45584946, 0x584d5020, 0x49434350].includes(type))
    }
  }
  check(size && (!canvas || canvas.every((v, i) => v === size[i])))
  return size
}

export function decodeImage(bytes, mime) {
  check(bytes.length > 0 && bytes.length <= maxBytes && imageTypes.includes(mime))
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const [width, height] = [jpeg, png, webp][imageTypes.indexOf(mime)](view)
  const image = PhotonImage.new_from_byteslice(bytes)
  try {
    check(image.get_width() === width && image.get_height() === height)
    const encoded = image.get_bytes_jpeg(85)
    check(encoded.length > 0 && encoded.length <= maxBytes)
    let binary = ''
    for (let i = 0; i < encoded.length; i += 8192) {
      binary += String.fromCharCode(...encoded.subarray(i, i + 8192))
    }
    return { type: 'image', mime_type: 'image/jpeg', data: btoa(binary) }
  } finally {
    image.free()
  }
}
