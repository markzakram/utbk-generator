"""Baca Mapping UTBK 2027 (xlsx) menjadi data/utbk-mapping.json.

Isi workbook dibaca sebagai data; tidak ada rumus yang dijalankan. Kolom berumus "=$S$1*M<n>" dihitung ulang di sini.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import openpyxl

SUMBER = Path(sys.argv[1] if len(sys.argv) > 1 else 'G:/Downloads/Mapping UTBK 2027 (1).xlsx')
KELUARAN = Path(__file__).resolve().parent.parent / 'data' / 'utbk-mapping.json'

SUBTES = [
    # kode, nama di sheet kuota, nama lengkap, lesson SiAdu, tes, baris awal, baris akhir
    ('PU', 'PU', 'Penalaran Umum', 'Penalaran Umum (PU)', 'TPS', 3, 23),
    ('PPU', 'PPU', 'Pengetahuan dan Pemahaman Umum', 'Pengetahuan dan Pemahaman Umum (PPU)', 'TPS', 24, 47),
    ('PBM', 'PBM', 'Pemahaman Bacaan dan Menulis', 'Pemahaman Bacaan dan Menulis (PBM)', 'TPS', 48, 69),
    ('PK', 'PK', 'Pengetahuan Kuantitatif', 'Pengetahuan Kuantitatif (PK)', 'TPS', 70, 88),
    ('LBI', 'Bahasa Indonesia', 'Literasi Bahasa Indonesia', 'Literasi Bahasa Indonesia (LBI)', 'Literasi', 89, 107),
    ('LBE', 'Bahasa Inggris', 'Literasi Bahasa Inggris', 'Literasi Bahasa Inggris (LBE)', 'Literasi', 108, 129),
    ('PM', 'PM', 'Penalaran Matematika', 'Penalaran Matematika (PM)', 'Literasi', 130, 160),
]
NAMA_PAKET_SHEET = {
    'Penalaran Umum (PU)': 'PU', 'Pengetahuan dan Pemahaman Umum (PPU)': 'PPU', 'Pemahaman Bacaan dan Menulis (PBM)': 'PBM',
    'Pengetahuan Kuantitatif (PK)': 'PK', 'Literasi Bahasa Indonesia (LBI)': 'LBI', 'Literasi Bahasa Inggris (LBE)': 'LBE',
    'Penalaran Matematika (PM)': 'PM',
}


def isi_gabungan(ws):
    """Nilai sel kiri-atas setiap rentang gabungan, untuk semua sel di rentang itu."""
    nilai = {}
    for rng in ws.merged_cells.ranges:
        v = ws.cell(rng.min_row, rng.min_col).value
        for r in range(rng.min_row, rng.max_row + 1):
            for c in range(rng.min_col, rng.max_col + 1):
                nilai[(r, c)] = (v, (rng.min_row, rng.min_col))
    return nilai


def sel(ws, gab, r, c):
    if (r, c) in gab:
        return gab[(r, c)][0]
    return ws.cell(r, c).value


def angka(v):
    return float(v) if isinstance(v, (int, float)) else 0.0


def menit(v):
    m = re.match(r"\s*([\d.,]+)", str(v or ''))
    return float(m.group(1).replace(',', '.')) if m else 0.0


def bentuk(v):
    teks = str(v or '').lower()
    hasil = []
    if 'option' in teks: hasil.append('pg')
    if 'isian' in teks: hasil.append('isian')
    if 'table' in teks or 'tabel' in teks: hasil.append('bs')
    return hasil


def baca_kuota(wb):
    ws6 = wb['6 TO 0 Latsol']
    ws10 = wb['10 TO 5 Latsol']
    gab = isi_gabungan(ws6)
    s1 = angka(ws10['S1'].value)
    subtes, baris = [], []
    for kode, nama_sheet, nama, lesson, tes, awal, akhir in SUBTES:
        assert str(ws6.cell(awal, 2).value).strip() == nama_sheet, (kode, ws6.cell(awal, 2).value)
        durasi_to, rentang_dilihat = 0.0, set()
        for r in range(awal, akhir + 1):
            key = gab.get((r, 12), (ws6.cell(r, 12).value, (r, 12)))
            if key[0] and key[1] not in rentang_dilihat:
                rentang_dilihat.add(key[1])
                durasi_to += menit(key[0])
        durasi_latsol = menit(sel(ws6, gab, awal, 15))
        bentuk_grup = None
        for r in range(awal, akhir + 1):
            c = sel(ws6, gab, r, 3)
            d = ws6.cell(r, 4).value
            if not c and not d:
                continue
            c, d = str(c or '').strip(), str(d or '').strip()
            if d:
                if ' - ' in c:
                    bab, sisa = c.split(' - ', 1)
                    subbab = sisa + ' – ' + d
                else:
                    bab, subbab = c, d
            else:
                bab, subbab = (c.split(' - ', 1) + [''])[:2] if ' - ' in c else (c, c)
            e = sel(ws6, gab, r, 5)
            if e:
                bentuk_grup = bentuk(e)
            s = ws10.cell(r, 19).value
            if isinstance(s, str) and s.startswith('=$S$1*M'):
                latsol_total = s1 * angka(ws6.cell(int(s.split('M')[1]), 13).value)
            else:
                latsol_total = angka(s)
            baris.append({
                'id': f'{kode}-{r:03d}', 'row': r, 'subtes': kode, 'bab': bab.strip(), 'subbab': subbab.strip(),
                'label': bab.strip() + ' – ' + subbab.strip(),
                'bentuk': bentuk_grup or ['pg'],
                'kuotaTO': int(angka(ws6.cell(r, 10).value)),
                'latsolPerPaket6': int(angka(ws6.cell(r, 13).value)),
                'latsolTotal': int(latsol_total),
            })
        subtes.append({
            'kode': kode, 'nama': nama, 'lesson': lesson, 'tes': tes,
            'soalTO': int(sum(b['kuotaTO'] for b in baris if b['subtes'] == kode)),
            'durasiTO': durasi_to, 'soalLatsol': 10, 'durasiLatsol': durasi_latsol,
        })
    profil = [
        {'id': '10to5latsol', 'nama': '10 TO + 5 Latsol', 'sheet': '10 TO 5 Latsol', 'to': int(angka(ws10['Q1'].value)), 'latsol': int(s1)},
        {'id': '6to', 'nama': '6 TO', 'sheet': '6 TO 0 Latsol', 'to': int(angka(ws6['Q1'].value)), 'latsol': int(angka(ws6['S1'].value))},
    ]
    return subtes, baris, profil


def baca_dokumen(wb):
    ws = wb['Paket 1-7 TO']
    gab = isi_gabungan(ws)
    dokumen = []
    for r in range(3, ws.max_row + 1):
        lesson = sel(ws, gab, r, 3)
        paket = ws.cell(r, 4).value
        if not lesson or not paket:
            continue
        cell = ws.cell(r, 5)
        url = cell.hyperlink.target if cell.hyperlink else None
        m = re.search(r'/d/([A-Za-z0-9_-]+)', url or '')
        tab = re.search(r'tab=(t\.[A-Za-z0-9]+)', url or '')
        dokumen.append({
            'row': r, 'subtes': NAMA_PAKET_SHEET[str(lesson).strip()],
            'paket': int(re.search(r'\d+', str(paket)).group()),
            'judul': str(cell.value).strip() if cell.value else None,
            'docId': m.group(1) if m else None, 'tab': tab.group(1) if tab and tab.group(1) != 't.0' else None,
            'keterangan': str(sel(ws, gab, r, 6) or '').strip() or None,
            'guru': str(sel(ws, gab, r, 7) or '').strip() or None,
            'catatan': str(ws.cell(r, 8).value or '').strip() or None,
            'inputSiadu': bool(ws.cell(r, 9).value),
        })
    return dokumen


def main():
    raw = SUMBER.read_bytes()
    wb = openpyxl.load_workbook(SUMBER)
    subtes, baris, profil = baca_kuota(wb)
    data = {
        'sumber': {'file': SUMBER.name, 'sha256': hashlib.sha256(raw).hexdigest()},
        'subtes': subtes, 'baris': baris, 'profil': profil, 'dokumen': baca_dokumen(wb),
    }
    KELUARAN.parent.mkdir(parents=True, exist_ok=True)
    KELUARAN.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    for s in subtes:
        rows = [b for b in baris if b['subtes'] == s['kode']]
        print(f"{s['kode']}: {len(rows)} subbab, TO {s['soalTO']} soal {s['durasiTO']:g}', latsol total {sum(b['latsolTotal'] for b in rows)}")
    print('dokumen:', len(data['dokumen']), '->', KELUARAN)


if __name__ == '__main__':
    main()
