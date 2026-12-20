/**
 * Recorta o selo "Empresa parceira do meio ambiente" da arte enviada pela empresa
 * (assets-src/brand/logo-selo-meio-ambiente-original.jpg) e remove o fundo branco,
 * mantendo o branco interno dos desenhos. Saída: public/images/selo-meio-ambiente.png
 */
import sharp from 'sharp';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'assets-src', 'brand', 'logo-selo-meio-ambiente-original.jpg');
const OUT = path.join(ROOT, 'public', 'images', 'selo-meio-ambiente.png');

export async function buildSeal() {
  // Faixa inferior da arte: círculo verde + selo
  const { data, info } = await sharp(SRC)
    .extract({ left: 90, top: 600, width: 720, height: 420 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const at = (x, y) => (y * w + x) * 4;
  const light = (i) => Math.min(data[i], data[i + 1], data[i + 2]);

  // Preenchimento a partir das bordas: só o branco ligado ao fundo vira transparente
  const bg = new Uint8Array(w * h);
  const stack = [];
  for (let x = 0; x < w; x++) stack.push([x, 0], [x, h - 1]);
  for (let y = 0; y < h; y++) stack.push([0, y], [w - 1, y]);
  while (stack.length) {
    const [x, y] = stack.pop();
    if (x < 0 || y < 0 || x >= w || y >= h || bg[y * w + x]) continue;
    if (light(at(x, y)) < 200) continue;
    bg[y * w + x] = 1;
    stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = at(x, y);
      if (bg[y * w + x]) {
        data[i + 3] = 0;
        continue;
      }
      // Suaviza a borda: pixels claros encostados no fundo ficam semitransparentes
      const touches = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => bg[(y + dy) * w + (x + dx)]);
      if (touches) data[i + 3] = Math.round(255 * Math.min(1, (255 - light(i)) / 110));
    }
  }
  await sharp(data, { raw: info }).trim({ threshold: 1 }).resize({ height: 220 }).png({ compressionLevel: 9 }).toFile(OUT);
  return OUT;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  console.log('✓', await buildSeal());
}
