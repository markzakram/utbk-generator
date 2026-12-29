import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { ukuranGambar, type MuatGambar } from '@/lib/ekspor/word';

const AKAR = path.resolve(__dirname, '..');

export const muatGambarFs: MuatGambar = async (src) => {
  // Visual soal berupa SVG diubah menjadi PNG, karena Word dan SiAdu memerlukan gambar raster.
  if (src.startsWith('data:image/svg')) {
    const data = new Uint8Array(await sharp(Buffer.from(decodeURIComponent(src.slice(src.indexOf(',') + 1))), { density: 144 }).png().toBuffer());
    const u = ukuranGambar(data);
    return u ? { data, type: u.type, lebar: u.lebar, tinggi: u.tinggi } : null;
  }
  const f = path.join(AKAR, 'public', src);
  if (!fs.existsSync(f)) return null;
  const data = new Uint8Array(fs.readFileSync(f));
  const u = ukuranGambar(data);
  return u ? { data, type: u.type, lebar: u.lebar, tinggi: u.tinggi } : null;
};
