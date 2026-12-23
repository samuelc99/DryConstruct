/**
 * Gera versões WebP responsivas das imagens em assets-src/ para public/images/.
 *
 *   assets-src/obras/         -> fotografias reais de obras da Dryconstruct
 *   assets-src/ilustrativas/  -> imagens de referência (Unsplash / banco de imagens)
 *   assets-src/brand/         -> logotipo e símbolo
 *
 * Para substituir ou adicionar uma foto: coloque o arquivo na pasta correta
 * e rode `npm run images`. O nome do arquivo vira o identificador usado em src/data.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { buildSeal } from './selo.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'assets-src');
const OUT = path.join(ROOT, 'public', 'images');
const WIDTHS = [480, 960, 1600];
const manifest = {};

fs.mkdirSync(OUT, { recursive: true });

for (const folder of ['obras', 'ilustrativas']) {
  const dir = path.join(SRC, folder);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
    const name = file.replace(/\.[^.]+$/, '');
    const input = sharp(path.join(dir, file)).rotate();
    const meta = await input.metadata();
    const widths = WIDTHS.filter((w) => w <= meta.width);
    if (!widths.length || widths.at(-1) < Math.min(meta.width, 1600)) widths.push(Math.min(meta.width, 1600));
    for (const w of widths) {
      const target = path.join(OUT, `${name}-${w}.webp`);
      if (!fs.existsSync(target)) {
        await sharp(path.join(dir, file)).rotate().resize({ width: w }).webp({ quality: 74 }).toFile(target);
      }
    }
    manifest[name] = {
      widths,
      ratio: +(meta.width / meta.height).toFixed(4),
    };
    console.log(`✓ ${folder}/${name} (${widths.join(', ')})`);
  }
}

// Logotipo: recorta margens e gera versão negativa (texto/forma ardósia -> branco) para fundos escuros.
const brand = path.join(SRC, 'brand', 'marca-original.png');
if (fs.existsSync(brand)) {
  const trimmed = await sharp(brand).trim({ threshold: 10 }).png().toBuffer();
  await sharp(trimmed).resize({ height: 160 }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo-dry-construct.png'));
  const { data, info } = await sharp(trimmed).resize({ height: 160 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    // pixels ardósia (azul-acinzentado) viram branco; verde permanece
    if (b > g - 10 && b > r && r < 160) {
      data[i] = 255; data[i + 1] = 255; data[i + 2] = 255;
    }
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'logo-dry-construct-negativo.png'));
  const sym = path.join(SRC, 'brand', 'simbolo-192.png');
  if (fs.existsSync(sym)) {
    await sharp(sym).resize(192).png().toFile(path.join(ROOT, 'public', 'icon-192.png'));
    await sharp(sym).resize(180).flatten({ background: '#ffffff' }).png().toFile(path.join(ROOT, 'public', 'apple-touch-icon.png'));
    await sharp(sym).resize(48).png().toFile(path.join(ROOT, 'public', 'favicon.png'));
    await writeIco(sym, path.join(ROOT, 'public', 'favicon.ico'));
  }
  const logoMeta = await sharp(path.join(OUT, 'logo-dry-construct.png')).metadata();
  manifest['logo'] = { widths: [logoMeta.width], ratio: +(logoMeta.width / logoMeta.height).toFixed(4) };
  console.log('✓ logotipo');
}

// Selo "Empresa parceira do meio ambiente" (rodapé)
await buildSeal();
console.log('✓ selo meio ambiente');

// Imagem Open Graph (1200x630)
const ogSrc = path.join(SRC, 'ilustrativas', 'sala-painel-amadeirado.jpg');
if (fs.existsSync(ogSrc)) {
  await sharp(ogSrc).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 78 }).toFile(path.join(ROOT, 'public', 'og-image.jpg'));
}

fs.writeFileSync(
  path.join(ROOT, 'src', 'data', 'image-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);
console.log('Manifesto gravado em src/data/image-manifest.json');

/** favicon.ico com o símbolo em 16, 32 e 48 px (PNGs dentro do .ico, aceito por todos os navegadores e pelo Google). */
async function writeIco(src, dest) {
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map((s) => sharp(src).resize(s, s).png().toBuffer()));
  const header = Buffer.alloc(6 + 16 * sizes.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(sizes.length, 4);
  let offset = header.length;
  sizes.forEach((s, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(s, e);
    header.writeUInt8(s, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(pngs[i].length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += pngs[i].length;
  });
  fs.writeFileSync(dest, Buffer.concat([header, ...pngs]));
}
