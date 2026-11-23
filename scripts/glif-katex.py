"""Ambil kerangka glif dan metrik TeX dari font KaTeX (node_modules/katex) untuk gambar rumus kurawal.

Hasilnya lib/ekspor/glif-katex.ts: [kedalaman, tinggi, koreksi miring, lebar] dalam em (dari fontMetricsData KaTeX)
dan jalur SVG dalam satuan font (sumbu y ke atas). Jalankan ulang bila versi KaTeX berubah:
    python -I scripts/glif-katex.py
"""
import json
import re
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

AKAR = Path(__file__).resolve().parent.parent
KATEX = AKAR / 'node_modules' / 'katex'

LATIN = [ord(c) for c in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ']
YUNANI = list(range(0x3B1, 0x3CA))  # alfa sampai omega kecil
PILIH = {
    # Angka, tanda baca, operator, dan huruf tegak untuk \text{...}.
    'Main-Regular': [ord(c) for c in '0123456789()[]+=<>,.:;/!%|'] + LATIN + [160, 0x2212, 0x22C5, 0xD7, 0xB1, 0xF7, 0x2264, 0x2265],
    'Math-Italic': LATIN + YUNANI,
    'Size1-Regular': [ord('{')],
    'Size2-Regular': [ord('{')],
    'Size3-Regular': [ord('{')],
    # Potongan kurawal bertumpuk: atas, tengah, bawah, sambungan.
    'Size4-Regular': [ord('{'), 0x23A7, 0x23A8, 0x23A9, 0x23AA],
}


def metrik():
    js = (KATEX / 'src' / 'fontMetricsData.js').read_text(encoding='utf8')
    js = js[js.index('{'):js.rindex('}') + 1]
    js = re.sub(r',(\s*[}\]])', r'\1', js)
    return json.loads(js)


def main():
    data = metrik()
    versi = json.loads((KATEX / 'package.json').read_text(encoding='utf8'))['version']
    keluar = {}
    upm = None
    for nama, kode in PILIH.items():
        font = TTFont(KATEX / 'dist' / 'fonts' / f'KaTeX_{nama}.ttf')
        u = font['head'].unitsPerEm
        if upm not in (None, u):
            sys.exit(f'unitsPerEm berbeda: {nama} {u}')
        upm = u
        cmap, glifs = font.getBestCmap(), font.getGlyphSet()
        isi = {}
        for k in kode:
            m = data[nama].get(str(k))
            if m is None:
                sys.exit(f'{nama} tidak punya metrik untuk U+{k:04X}')
            jalur = ''
            if k != 160:
                if k not in cmap:
                    sys.exit(f'{nama} tidak punya glif U+{k:04X}')
                pena = SVGPathPen(glifs, lambda v: f'{v:g}')
                glifs[cmap[k]].draw(pena)
                jalur = pena.getCommands()
            dalam, tinggi, miring, _, lebar = m
            isi[k] = [dalam, tinggi, miring, lebar, jalur]
        keluar[nama] = isi
    baris = [
        f'/* Dibuat oleh scripts/glif-katex.py dari font KaTeX {versi} (lisensi MIT). Jangan diubah manual. */',
        '/** [kedalaman, tinggi, koreksi miring, lebar] dalam em; jalur SVG dalam satuan font, sumbu y ke atas. */',
        'export type Glif = [number, number, number, number, string];',
        f'export const UPM = {upm};',
        'export const GLIF: Record<string, Record<number, Glif>> = ' + json.dumps(keluar, separators=(',', ':')) + ';',
        '',
    ]
    tujuan = AKAR / 'lib' / 'ekspor' / 'glif-katex.ts'
    tujuan.write_text('\n'.join(baris), encoding='utf8')
    print(f'{tujuan.relative_to(AKAR)}: {sum(len(v) for v in keluar.values())} glif, {tujuan.stat().st_size // 1024} KB, upm {upm}')


if __name__ == '__main__':
    main()
