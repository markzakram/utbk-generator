"""Periksa berkas ekspor di satu folder output/<batch>: DOCX SiAdu, naskah, kunci, CSV, JSON.

python scripts/verify_ekspor.py output/<folder>
"""
import csv
import io
import json
import re
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
M = '{http://schemas.openxmlformats.org/officeDocument/2006/math}'
lulus, gagal = 0, []


def cek(kondisi, pesan):
    global lulus
    if kondisi: lulus += 1
    else: gagal.append(pesan)


def paragraf(docx):
    z = zipfile.ZipFile(docx)
    root = ET.fromstring(z.read('word/document.xml'))
    teks = [''.join(t.text or '' for t in p.iter(W + 't')) for p in root.iter(W + 'p')]
    return z, root, teks


# Sisa LaTeX di dalam equation Word: perintah yang tidak dikenal pengubah tercetak sebagai namanya (pilot v3 PU 21: \oplus tercetak "oplus").
BOCOR = re.compile(r'[\\^_]|(?<![a-z])(frac|dfrac|sqrt|oplus|otimes|cdot|times|begin|mathrm|operatorname|infty|alpha|theta|leq|geq)(?![a-z])')


def rumus_bocor(root):
    return [t for t in (''.join(x.text or '' for x in o.iter(M + 't')) for o in root.iter(M + 'oMath')) if BOCOR.search(t)]


WP = '{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}'


def kurawal(root):
    """QC 5: rumus \\begin{cases} menjadi gambar bergaya LaTeX (sumber di teks alternatif), bukan matriks equation Word.
    Hasil: (jumlah cases di teks alternatif gambar, jumlah kurawal matriks yang tersisa di equation Word)."""
    gambar = sum(d.get('descr', '').count('\\begin{cases}') for d in root.iter(WP + 'docPr'))
    sisa = sum(1 for d in root.iter(M + 'd') if any(b.get(M + 'val') == '{' for b in d.iter(M + 'begChr')) and d.find(f'{M}e/{M}m') is not None)
    return gambar, sisa


def teks_soal(s):
    blok = lambda bs: [b.get('teks', '') for b in bs if b.get('t') == 'p'] + [c for b in bs if b.get('t') == 'tabel' for r in b['baris'] for c in r]
    return blok(s.get('stem', [])) + blok(s.get('pembahasan', [])) + (s.get('opsi') or []) + (s.get('pernyataan') or [])


def teks_stimulus(batch, s):
    st = batch.get('stimulus', {}).get(s.get('stimulusId') or '', {})
    return [b.get('teks', '') for b in st.get('isi', []) if b.get('t') == 'p']


def main():
    folder = Path(sys.argv[1])
    batch = json.loads((folder / 'batch.json').read_text(encoding='utf-8'))
    ids = [(pk['id'], s, i) for pk in batch['paket'] for s, xs in pk['subtes'].items() for i in xs]
    # SiAdu
    siadu = sorted((folder / 'siadu').rglob('*.docx'))
    total = 0
    for f in siadu:
        z, root, teks = paragraf(f)
        nomor = [t for t in teks if re.fullmatch(r'Soal \d+', t)]
        jawab = [t for t in teks if t.startswith('Jawaban: ')]
        total += len(nomor)
        cek(len(nomor) == len(jawab), f'{f.name}: {len(nomor)} soal vs {len(jawab)} jawaban')
        for k, t in enumerate(teks):
            if re.fullmatch(r'Soal \d+', t):
                kepala = teks[k + 1:k + 6]
                cek(kepala[0] == 'Category: UTBK SNBT' and kepala[1].startswith('Lesson: ') and kepala[2].startswith('Chapter: ')
                    and kepala[3].startswith('Bentuk Soal: ') and kepala[4].startswith('Tingkat Kesulitan: '), f'{f.name} {t}: kepala SiAdu tidak urut {kepala}')
        for j in jawab:
            cek(re.fullmatch(r'Jawaban: ([A-E]|.+)', j), f'{f.name}: format jawaban {j!r}')
        cek(not any('$$' in t for t in teks), f'{f.name}: rumus masih berupa teks $$ (harus equation Word)')
        rumus_siadu = len(list(root.iter(M + 'oMath')))
        isi = [t for pk, s, i in ids if f.name == f"{pk.replace(' ', '-')}-{s}-siadu.docx" for t in teks_soal(batch['soal'][i]) + teks_stimulus(batch, batch['soal'][i])]
        # Rumus LaTeX di sumber harus menjadi equation Word. Latsol PK/PM bisa berisi soal variasi yang angkanya teks biasa (tanpa $),
        # jadi berkas tanpa LaTeX di sumber tidak dituntut punya equation.
        latex = sum(len(re.findall(r'\$[^$]+\$', t)) for t in isi)
        if re.search(r'-(PK|PM)-siadu', f.name): cek(rumus_siadu > 0 or latex == 0, f'{f.name}: equation Word ada ({rumus_siadu}, LaTeX di sumber {latex})')
        bocor = rumus_bocor(root)
        cek(not bocor, f'{f.name}: sisa LaTeX di equation Word {bocor[:3]}')
        harap = sum(t.count('\\begin{cases}') for pk, s, i in ids if f.name == f"{pk.replace(' ', '-')}-{s}-siadu.docx" for t in teks_soal(batch['soal'][i]))
        gambar_kasus, sisa = kurawal(root)
        cek(gambar_kasus >= harap and not sisa, f'{f.name}: cases sebagai gambar LaTeX {gambar_kasus}/{harap}, kurawal matriks tersisa {sisa}')
        cek(z.testzip() is None, f'{f.name}: zip rusak')
    cek(total == len(ids), f'jumlah soal di DOCX SiAdu {total} = soal batch {len(ids)}')
    # Naskah
    for nama in ('naskah-soal.docx', 'naskah-pembahasan.docx'):
        z, root, teks = paragraf(folder / nama)
        rumus = len(list(root.iter(M + 'oMath')))
        gambar = len([n for n in z.namelist() if n.startswith('word/media/')])
        nomor = [t for t in teks if re.fullmatch(r'\d+\.', t)]
        cek(len(nomor) == len(ids), f'{nama}: {len(nomor)} nomor soal vs {len(ids)}')
        cek(rumus > max(10, len(ids) // 20), f'{nama}: rumus OMML ada ({rumus})')
        bocor = rumus_bocor(root)
        cek(not bocor, f'{nama}: sisa LaTeX di equation Word {bocor[:3]}')
        gambar_kasus, sisa = kurawal(root)
        cek(not sisa, f'{nama}: kurawal matriks tersisa di equation Word ({sisa}), harus gambar LaTeX')
        cek(gambar > 0 or not any('/media/' in json.dumps(batch['soal'][i]) for _, _, i in ids), f'{nama}: gambar tertanam ({gambar})')
        print(f'  {nama}: {len(nomor)} soal, {rumus} rumus OMML, {gambar} gambar ({gambar_kasus} rumus cases)')
    # Kunci
    z, root, teks = paragraf(folder / 'kunci.docx')
    cek(sum(1 for t in teks if t.startswith('Kunci ')) == len(batch['paket']), 'kunci.docx: satu judul per paket')
    # CSV
    rows = list(csv.DictReader(io.StringIO((folder / 'soal.csv').read_text(encoding='utf-8-sig'))))
    cek(len(rows) == len(ids), f'soal.csv: {len(rows)} baris vs {len(ids)}')
    cek(all(r['kunci'] for r in rows), 'soal.csv: kunci terisi semua')
    print(f'verify:ekspor: {lulus} lulus, {len(gagal)} gagal')
    for g in gagal[:30]: print('  GAGAL', g)
    sys.exit(1 if gagal else 0)


if __name__ == '__main__':
    main()
