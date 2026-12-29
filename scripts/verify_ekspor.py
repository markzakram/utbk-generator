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


# Angka saja (36, -2, 2,5, 1.250, 40%) tidak boleh menjadi equation Word: importir SiAdu mengubahnya menjadi $$36$$ (4 Desember 2026).
ANGKA = re.compile(r'[-−]?\d+(?:\.\d{3})*(?:,\d+)?%?')


RUN_SAJA = {'oMath', 'r', 't', 'rPr', 'sty', 'scr', 'nor', 'lit'}


def rumus_angka(root):
    """Equation Word yang isinya hanya run teks berupa angka (pangkat, pecahan, akar, dan sejenisnya tidak dihitung)."""
    hasil = []
    for o in root.iter(M + 'oMath'):
        if any(e.tag.startswith(M) and e.tag[len(M):] not in RUN_SAJA for e in o.iter()): continue
        t = ''.join(x.text or '' for x in o.iter(M + 't')).replace(' ', '')
        if ANGKA.fullmatch(t): hasil.append(t)
    return hasil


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
    sys.stdout.reconfigure(encoding='utf-8')
    folder = Path(sys.argv[1])
    batch = json.loads((folder / 'batch.json').read_text(encoding='utf-8'))
    ids = [(pk['id'], s, i) for pk in batch['paket'] for s, xs in pk['subtes'].items() for i in xs]
    # SiAdu: dua keluaran (4 Desember 2026), siadu-equation/ dengan equation Word dan siadu-latex/ dengan rumus teks $$LaTeX$$.
    eq = sorted((folder / 'siadu-equation').rglob('*.docx'))
    lx = sorted((folder / 'siadu-latex').rglob('*.docx'))
    cek(not (folder / 'siadu').exists(), 'folder lama siadu/ masih ada; keluaran SiAdu kini siadu-equation/ dan siadu-latex/')
    cek([f.name.replace('-siadu-equation.docx', '') for f in eq] == [f.name.replace('-siadu-latex.docx', '') for f in lx] and eq,
        f'siadu-equation/ ({len(eq)} berkas) dan siadu-latex/ ({len(lx)} berkas) harus berisi paket × subtes yang sama')
    for mode, daftar in (('equation', eq), ('latex', lx)):
        total = sum(cek_siadu(f, mode, batch, ids) for f in daftar)
        cek(total == len(ids), f'jumlah soal di DOCX SiAdu {mode} {total} = soal batch {len(ids)}')
        print(f'  SiAdu {mode}: {len(daftar)} berkas, {total} soal')
    naskah(folder, batch, ids)
    print(f'verify:ekspor: {lulus} lulus, {len(gagal)} gagal')
    for g in gagal[:30]: print('  GAGAL', g)
    sys.exit(1 if gagal else 0)


MATH = re.compile(r'(?<!\\)\$([^$]+?)(?<!\\)\$')


def polos_angka(latex):
    """Sama dengan angkaSaja di lib/ekspor/word.ts: isi rumus yang hanya angka."""
    s = re.sub(r'\{([.,])\}', r'\1', latex.strip()).replace('\\%', '%')
    return ANGKA.fullmatch(re.sub(r'\s+', '', s)) is not None


def cek_siadu(f, mode, batch, ids):
    """Periksa satu berkas SiAdu (mode 'equation' atau 'latex'); hasil: jumlah soal di berkas."""
    z, root, teks = paragraf(f)
    dasar = re.sub(r'-siadu-(equation|latex)\.docx$', '-siadu.docx', f.name)
    sumber = [batch['soal'][i] for pk, s, i in ids if dasar == f"{pk.replace(' ', '-')}-{s}-siadu.docx"]
    nomor = [t for t in teks if re.fullmatch(r'Soal \d+', t)]
    jawab = [t for t in teks if t.startswith('Jawaban: ')]
    cek(len(nomor) == len(jawab) == len(sumber), f'{f.name}: {len(nomor)} soal vs {len(jawab)} jawaban vs {len(sumber)} soal batch')
    # Chapter = "Paket N" untuk TO N dan Latsol N, karena nomor dalam paket tidak boleh diacak (3 Desember 2026).
    asal = re.match(r'(?:TO|Latsol)-(\d+)-', f.name)
    chapter = f"Chapter: Paket {asal[1] if asal else '?'}"
    for k, t in enumerate(teks):
        if re.fullmatch(r'Soal \d+', t):
            kepala = teks[k + 1:k + 6]
            cek(kepala[0] == 'Category: UTBK SNBT' and kepala[1].startswith('Lesson: ') and kepala[2] == chapter
                and kepala[3].startswith('Bentuk Soal: ') and kepala[4].startswith('Tingkat Kesulitan: '), f'{f.name} {t}: kepala SiAdu tidak urut atau chapter bukan {chapter!r}: {kepala}')
    for j in jawab:
        cek(re.fullmatch(r'Jawaban: ([A-E]|.+)', j), f'{f.name}: format jawaban {j!r}')
    # Short Answer: baris Jawaban teks polos, tanpa $ dan tanpa equation Word.
    ps = list(root.iter(W + 'p'))
    bentuk = None
    for k, t in enumerate(teks):
        if t.startswith('Bentuk Soal: '): bentuk = t[len('Bentuk Soal: '):]
        elif t.startswith('Jawaban: ') and bentuk == 'Short Answer':
            cek(not re.search(r'[$\\{}^]', t) and ps[k].find(f'.//{M}oMath') is None, f'{f.name}: jawaban Short Answer bukan teks polos {t!r}')
    isi = [t for so in sumber for t in teks_soal(so) + teks_stimulus(batch, so)]
    # Latsol PK/PM bisa berisi soal variasi yang angkanya teks biasa (tanpa $), jadi berkas tanpa LaTeX di sumber tidak dituntut punya rumus.
    latex = [m[1].strip() for t in isi for m in MATH.finditer(t) if not polos_angka(m[1])]
    harap = sum(t.count('\\begin{cases}') for so in sumber for t in teks_soal(so))
    rumus_omml = len(list(root.iter(M + 'oMath')))
    gambar_kasus, sisa = kurawal(root)
    if mode == 'equation':
        angka = rumus_angka(root)
        cek(not angka, f'{f.name}: angka saja masih berupa equation Word {angka[:5]}')
        cek(not any('$$' in t for t in teks), f'{f.name}: rumus masih berupa teks $$ (harus equation Word)')
        if re.search(r'-(PK|PM)-siadu', f.name): cek(rumus_omml > 0 or not latex, f'{f.name}: equation Word ada ({rumus_omml}, LaTeX di sumber {len(latex)})')
        bocor = rumus_bocor(root)
        cek(not bocor, f'{f.name}: sisa LaTeX di equation Word {bocor[:3]}')
        cek(gambar_kasus >= harap and not sisa, f'{f.name}: cases sebagai gambar LaTeX {gambar_kasus}/{harap}, kurawal matriks tersisa {sisa}')
    else:
        # Rumus teks $$LaTeX$$: tanpa equation Word dan tanpa gambar rumus, pembatas $$ berpasangan di tiap paragraf,
        # angka saja tidak dibungkus $$, dan setiap rumus sumber (selain angka saja) muncul utuh.
        cek(rumus_omml == 0 and gambar_kasus == 0, f'{f.name}: masih ada equation Word ({rumus_omml}) atau gambar cases ({gambar_kasus})')
        ganjil = [t for t in teks if t.count('$$') % 2]
        cek(not ganjil, f'{f.name}: pembatas $$ tidak berpasangan {ganjil[:2]}')
        dalam = [m[1] for t in teks for m in re.finditer(r'\$\$(.+?)\$\$', t)]
        angka = [x for x in dalam if polos_angka(x)]
        cek(not angka, f'{f.name}: angka saja masih dibungkus $$ {angka[:5]}')
        semua = '\n'.join(teks)
        hilang = [x for x in latex if x not in semua]
        cek(not hilang, f'{f.name}: rumus sumber tidak muncul sebagai teks LaTeX {hilang[:3]}')
        if re.search(r'-(PK|PM)-siadu', f.name): cek(dalam or not latex, f'{f.name}: rumus $$ ada ({len(dalam)}, LaTeX di sumber {len(latex)})')
    cek(z.testzip() is None, f'{f.name}: zip rusak')
    return len(nomor)


def naskah(folder, batch, ids):
    for nama in ('naskah-soal.docx', 'naskah-pembahasan.docx'):
        z, root, teks = paragraf(folder / nama)
        rumus = len(list(root.iter(M + 'oMath')))
        gambar = len([n for n in z.namelist() if n.startswith('word/media/')])
        nomor = [t for t in teks if re.fullmatch(r'\d+\.', t)]
        cek(len(nomor) == len(ids), f'{nama}: {len(nomor)} nomor soal vs {len(ids)}')
        # LIP: rumus hanya ada di pembahasan, jadi naskah soalnya wajar tanpa equation Word.
        lip_saja = nama == 'naskah-soal.docx' and {s for _, s, _ in ids} == {'LIP'}
        cek(rumus > max(10, len(ids) // 20) or lip_saja, f'{nama}: rumus OMML ada ({rumus})')
        bocor = rumus_bocor(root)
        cek(not bocor, f'{nama}: sisa LaTeX di equation Word {bocor[:3]}')
        angka = rumus_angka(root)
        cek(not angka, f'{nama}: angka saja masih berupa equation Word {angka[:5]}')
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


if __name__ == '__main__':
    main()
