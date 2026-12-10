// The PNG uses one bit per pixel. Palette index 0 is clear and index 1 is black.
const SIZE = 96;
const uint32 = (n: number) => new Uint8Array([n >>> 24, n >>> 16, n >>> 8, n]);

function chunk(name: string, data: Uint8Array) {
  const body = new Uint8Array(4 + data.length);
  body.set(new TextEncoder().encode(name));
  body.set(data, 4);
  let crc = 0xffffffff;
  for (const byte of body) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return [uint32(data.length), body, uint32(~crc)];
}

async function encode(pixels: Float32Array) {
  const stride = 1 + SIZE / 8; // Zero filter byte at the start of each scanline.
  const rows = new Uint8Array(SIZE * stride);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = y * SIZE + x;
      const dark = pixels[i] < 128;
      if (dark) rows[y * stride + 1 + (x >> 3)] |= 128 >> (x % 8);
      const error = (pixels[i] - (dark ? 0 : 255)) / 16;
      if (x + 1 < SIZE) pixels[i + 1] += 7 * error;
      if (y + 1 < SIZE) {
        if (x) pixels[i + SIZE - 1] += 3 * error;
        pixels[i + SIZE] += 5 * error;
        if (x + 1 < SIZE) pixels[i + SIZE + 1] += error;
      }
    }
  }
  const compressed = new Blob([rows]).stream().pipeThrough(new CompressionStream("deflate"));
  const palette = new Uint8Array([255,255,255, 0,0,0]);
  const header = new Uint8Array([...uint32(SIZE), ...uint32(SIZE), 1, 3, 0, 0, 0]);
  return new Blob([
    new Uint8Array([137,80,78,71,13,10,26,10]), ...chunk("IHDR", header),
    ...chunk("PLTE", palette), ...chunk("tRNS", new Uint8Array([0,255])),
    ...chunk("IDAT", new Uint8Array(await new Response(compressed).arrayBuffer())),
    ...chunk("IEND", new Uint8Array()),
  ], { type: "image/png" });
}

export async function ditherSelfie(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    const side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.drawImage(photo, (photo.naturalWidth-side)/2, (photo.naturalHeight-side)/2, side, side, 0, 0, SIZE, SIZE);
    const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
    const gray = Float32Array.from({ length: SIZE * SIZE }, (_, i) => {
      const j = i * 4;
      return data[j]*.299 + data[j+1]*.587 + data[j+2]*.114;
    });
    const png = await encode(gray);
    return "data:image/png;base64," + btoa(String.fromCharCode(...new Uint8Array(await png.arrayBuffer())));
  } finally { URL.revokeObjectURL(url); }
}
