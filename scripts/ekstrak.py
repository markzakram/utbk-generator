"""Ubah setiap .docx di references/sumber menjadi markdown ternormalisasi di references/md/.

- Rumus OMML -> $LaTeX$
- Tabel -> tabel pipa markdown
- Gambar -> ![](/media/<docId>/<nama>) dan berkasnya disalin ke public/media/<docId>/
- Penomoran otomatis Word (A., B., 1.) ditulis ulang sebagai teks
Dokumen .md (unduhan teks Drive) disalin apa adanya.
Isi dokumen hanya dibaca sebagai data.
"""
import json
import re
import shutil
import sys
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
SUMBER = AKAR / 'references' / 'sumber'
KELUAR = AKAR / 'references' / 'md'
MEDIA = AKAR / 'public' / 'media'

W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
M = '{http://schemas.openxmlformats.org/officeDocument/2006/math}'
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
V = '{urn:schemas-microsoft-com:vml}'
PR = '{http://schemas.openxmlformats.org/package/2006/relationships}'

SIMBOL = {
    '×': r'\times ', '÷': r'\div ', '≤': r'\le ', '≥': r'\ge ', '≠': r'\ne ', '±': r'\pm ', '∓': r'\mp ', '·': r'\cdot ', '∙': r'\cdot ',
    '−': '-', '–': '-', '…': r'\ldots ', '⋯': r'\cdots ', '∞': r'\infty ', 'π': r'\pi ', 'θ': r'\theta ', 'α': r'\alpha ', 'β': r'\beta ',
    'γ': r'\gamma ', 'Δ': r'\Delta ', 'δ': r'\delta ', 'λ': r'\lambda ', 'μ': r'\mu ', 'σ': r'\sigma ', 'Σ': r'\Sigma ', 'ρ': r'\rho ',
    'φ': r'\varphi ', 'ω': r'\omega ', 'Ω': r'\Omega ', '°': r'^{\circ}', '∘': r'\circ ', '→': r'\to ', '⇒': r'\Rightarrow ', '⇔': r'\Leftrightarrow ',
    '↔': r'\leftrightarrow ', '∈': r'\in ', '∉': r'\notin ', '⊂': r'\subset ', '⊆': r'\subseteq ', '∪': r'\cup ', '∩': r'\cap ', '∅': r'\emptyset ',
    '∠': r'\angle ', '△': r'\triangle ', '≈': r'\approx ', '≡': r'\equiv ', '∴': r'\therefore ', '∵': r'\because ', '∧': r'\land ', '∨': r'\lor ',
    '¬': r'\neg ', '%': r'\%', '#': r'\#', '&': r'\&', '$': r'\$', '{': r'\{', '}': r'\}', 'ℝ': r'\mathbb{R}', '∥': r'\parallel ', '⊥': r'\perp ',
    '′': "'", '″': "''", '∑': r'\sum ', '∏': r'\prod ', '∫': r'\int ', '√': r'\surd ', '≅': r'\cong ', '∼': r'\sim ', '~': r'\sim ', '\u00a0': ' ',
    '⟨': r'\langle ', '⟩': r'\rangle ', '|': '|', '\\': r'\backslash ', '^': r'\hat{}', '_': r'\_',
}
FUNGSI = {'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'ln', 'lim', 'max', 'min', 'exp'}
DELIM = {'(': '(', ')': ')', '[': '[', ']': ']', '{': r'\{', '}': r'\}', '|': '|', '‖': r'\|', '⟨': r'\langle', '⟩': r'\rangle',
         '⌊': r'\lfloor', '⌋': r'\rfloor', '⌈': r'\lceil', '⌉': r'\rceil', '': '.'}
AKSEN = {'\u0304': r'\bar', '\u0305': r'\overline', '\u20d7': r'\vec', '\u0302': r'\hat', '\u0307': r'\dot', '\u0303': r'\tilde', '¯': r'\bar', '→': r'\vec'}


def val(node, tag, default=None):
    if node is None:
        return default
    el = node.find(tag)
    if el is None:
        return default
    return el.get(M + 'val', el.get(W + 'val', default))


def teks_math(s):
    s = s.replace('​', '').replace('﻿', '')
    keluar = []
    for ch in s:
        keluar.append(SIMBOL.get(ch, ch))
    t = ''.join(keluar)
    t = re.sub(r'(?<=\d),(?=\d)', '{,}', t)
    return t


def kata_teks(t, normal):
    """Bungkus kata biasa dalam \\text{} agar tidak dicetak miring."""
    polos = t.strip()
    if not polos:
        return t
    if normal or ' ' in polos or (re.fullmatch(r'[A-Za-z]{3,}', polos) and polos.lower() not in FUNGSI):
        if re.search(r'[A-Za-z]{2,}', polos):
            isi = polos.replace('\\', '').replace('{', '').replace('}', '')
            isi = re.sub(r'([%#&$_])', r'\\\1', isi).replace('^', r'\^{}').replace('~', r'\~{}')
            return r'\text{' + isi + '}' + (' ' if t.endswith(' ') else '')
    return teks_math(t)


def anak(node):
    return ''.join(omml(c) for c in node)


def bagian(node, tag):
    el = node.find(tag)
    return anak(el) if el is not None else ''


def omml(node):
    tag = node.tag
    if tag == M + 'r':
        rpr = node.find(M + 'rPr')
        normal = rpr is not None and (rpr.find(M + 'nor') is not None or val(rpr, M + 'sty') == 'p')
        t = ''.join(x.text or '' for x in node.iter(M + 't'))
        if not t:
            t = ''.join(x.text or '' for x in node.iter(W + 't'))
        return kata_teks(t, normal) if re.search(r'[A-Za-z]{2,}', t) else teks_math(t)
    if tag == M + 'f':
        return r'\frac{' + bagian(node, M + 'num') + '}{' + bagian(node, M + 'den') + '}'
    if tag == M + 'sSup':
        return '{' + bagian(node, M + 'e') + '}^{' + bagian(node, M + 'sup') + '}'
    if tag == M + 'sSub':
        return '{' + bagian(node, M + 'e') + '}_{' + bagian(node, M + 'sub') + '}'
    if tag == M + 'sSubSup':
        return '{' + bagian(node, M + 'e') + '}_{' + bagian(node, M + 'sub') + '}^{' + bagian(node, M + 'sup') + '}'
    if tag == M + 'sPre':
        return '{}_{' + bagian(node, M + 'sub') + '}^{' + bagian(node, M + 'sup') + '}{' + bagian(node, M + 'e') + '}'
    if tag == M + 'rad':
        pr = node.find(M + 'radPr')
        deg = bagian(node, M + 'deg').strip()
        hide = val(pr, M + 'degHide') in ('1', 'on', 'true')
        return (r'\sqrt[' + deg + ']{' if deg and not hide else r'\sqrt{') + bagian(node, M + 'e') + '}'
    if tag == M + 'd':
        pr = node.find(M + 'dPr')
        beg = val(pr, M + 'begChr', '(')
        end = val(pr, M + 'endChr', ')')
        sep = val(pr, M + 'sepChr', '|')
        isi = [anak(e) for e in node.findall(M + 'e')]
        sep_tex = DELIM.get(sep, sep) if sep != '|' else r'\mid '
        return r'\left' + DELIM.get(beg, '.') + ' ' + (' ' + sep_tex + ' ').join(isi) + r' \right' + DELIM.get(end, '.')
    if tag == M + 'nary':
        pr = node.find(M + 'naryPr')
        chr_ = val(pr, M + 'chr', '∫')
        op = {'∑': r'\sum', '∏': r'\prod', '∫': r'\int', '∬': r'\iint', '⋃': r'\bigcup', '⋂': r'\bigcap'}.get(chr_, r'\sum')
        sub, sup = bagian(node, M + 'sub'), bagian(node, M + 'sup')
        return op + ('_{' + sub + '}' if sub else '') + ('^{' + sup + '}' if sup else '') + '{' + bagian(node, M + 'e') + '}'
    if tag == M + 'func':
        nama = re.sub(r'\\text\{([^}]*)\}', r'\1', bagian(node, M + 'fName')).strip()
        kepala = '\\' + nama if nama in FUNGSI else r'\operatorname{' + nama + '}'
        return kepala + '{' + bagian(node, M + 'e') + '}'
    if tag == M + 'limLow':
        e = re.sub(r'\\text\{([^}]*)\}', r'\1', bagian(node, M + 'e')).strip()
        lim = bagian(node, M + 'lim')
        return (r'\lim_{' + lim + '}') if e in ('lim', r'\lim') else (r'\underset{' + lim + '}{' + e + '}')
    if tag == M + 'limUpp':
        return r'\overset{' + bagian(node, M + 'lim') + '}{' + bagian(node, M + 'e') + '}'
    if tag == M + 'acc':
        chr_ = val(node.find(M + 'accPr'), M + 'chr', '\u0302')
        return AKSEN.get(chr_, r'\hat') + '{' + bagian(node, M + 'e') + '}'
    if tag == M + 'bar':
        pos = val(node.find(M + 'barPr'), M + 'pos', 'bot')
        return (r'\overline{' if pos == 'top' else r'\underline{') + bagian(node, M + 'e') + '}'
    if tag == M + 'groupChr':
        chr_ = val(node.find(M + 'groupChrPr'), M + 'chr', '⏟')
        return (r'\overbrace{' if chr_ == '⏞' else r'\underbrace{') + bagian(node, M + 'e') + '}'
    if tag == M + 'm':
        baris = [' & '.join(anak(e) for e in mr.findall(M + 'e')) for mr in node.findall(M + 'mr')]
        return r'\begin{matrix}' + r' \\ '.join(baris) + r'\end{matrix}'
    if tag == M + 'eqArr':
        return r'\begin{array}{l}' + r' \\ '.join(anak(e) for e in node.findall(M + 'e')) + r'\end{array}'
    if tag in (M + 'rPr', M + 'ctrlPr', M + 'fPr', M + 'dPr', M + 'radPr', M + 'naryPr', M + 'sSupPr', M + 'sSubPr', M + 'funcPr',
               M + 'accPr', M + 'barPr', M + 'mPr', M + 'eqArrPr', M + 'limLowPr', M + 'limUppPr', M + 'groupChrPr', M + 'boxPr',
               M + 'borderBoxPr', M + 'sSubSupPr', M + 'sPrePr', M + 'phantPr', M + 'oMathParaPr', W + 'rPr'):
        return ''
    if tag in (W + 't',):
        return teks_math(node.text or '')
    return anak(node)


def latex(node):
    t = omml(node)
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'\{\}\^', '^', t) if t.startswith('{}^') else t
    return t


class Penomoran:
    def __init__(self, archive):
        self.fmt = {}
        self.hitung = {}
        try:
            root = ET.fromstring(archive.read('word/numbering.xml'))
        except KeyError:
            return
        abstrak = {}
        for an in root.findall(W + 'abstractNum'):
            lv = {}
            for lvl in an.findall(W + 'lvl'):
                ilvl = int(lvl.get(W + 'ilvl'))
                lv[ilvl] = (val(lvl, W + 'numFmt', 'decimal'), val(lvl, W + 'lvlText', '%1.'), int(val(lvl, W + 'start', '1')))
            abstrak[an.get(W + 'abstractNumId')] = lv
        for num in root.findall(W + 'num'):
            aid = val(num, W + 'abstractNumId')
            self.fmt[num.get(W + 'numId')] = abstrak.get(aid, {})

    @staticmethod
    def format(fmt, n):
        if fmt == 'upperLetter': return chr(64 + ((n - 1) % 26 + 1))
        if fmt == 'lowerLetter': return chr(96 + ((n - 1) % 26 + 1))
        if fmt == 'upperRoman': return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][min(n, 10) - 1]
        if fmt == 'lowerRoman': return ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'][min(n, 10) - 1]
        if fmt == 'bullet' or fmt == 'none': return None
        return str(n)

    def label(self, num_id, ilvl):
        lv = self.fmt.get(num_id, {}).get(ilvl)
        if not lv:
            return None
        fmt, teks, mulai = lv
        key = (num_id, ilvl)
        self.hitung[key] = self.hitung.get(key, mulai - 1) + 1
        for (nid, l) in list(self.hitung):
            if nid == num_id and l > ilvl:
                del self.hitung[(nid, l)]
        if fmt in ('bullet', 'none'):
            return '•' if fmt == 'bullet' else None
        hasil = teks
        for i in range(ilvl + 1):
            lvi = self.fmt.get(num_id, {}).get(i)
            nilai = self.hitung.get((num_id, i), (lvi[2] if lvi else 1))
            f = self.format(lvi[0] if lvi else 'decimal', nilai) or ''
            hasil = hasil.replace('%' + str(i + 1), f)
        return hasil


class Ekstrak:
    def __init__(self, path):
        self.doc_id = path.stem
        self.z = zipfile.ZipFile(path)
        rels = ET.fromstring(self.z.read('word/_rels/document.xml.rels'))
        self.rels = {r.get('Id'): r.get('Target') for r in rels.findall(PR + 'Relationship')}
        self.nomor = Penomoran(self.z)
        self.media_out = MEDIA / self.doc_id
        self.jumlah_rumus = 0
        self.jumlah_gambar = 0

    def gambar(self, rid):
        target = self.rels.get(rid)
        if not target:
            return ''
        nama = target.split('/')[-1]
        sumber = 'word/' + target if not target.startswith('/') else target[1:]
        try:
            data = self.z.read(sumber)
        except KeyError:
            return ''
        self.media_out.mkdir(parents=True, exist_ok=True)
        (self.media_out / nama).write_bytes(data)
        self.jumlah_gambar += 1
        return f'![](/media/{self.doc_id}/{nama})'

    def run_teks(self, r):
        keluar = []
        for c in r:
            if c.tag == W + 't':
                keluar.append(c.text or '')
            elif c.tag == W + 'tab':
                keluar.append(' ')
            elif c.tag in (W + 'br', W + 'cr'):
                keluar.append('\n')
            elif c.tag == W + 'drawing':
                for blip in c.iter(A + 'blip'):
                    keluar.append(self.gambar(blip.get(R + 'embed')))
            elif c.tag == W + 'pict' or c.tag == W + 'object':
                for im in c.iter(V + 'imagedata'):
                    keluar.append(self.gambar(im.get(R + 'id')))
            elif c.tag == W + 'sym':
                kode = c.get(W + 'char', '')
                keluar.append({'F0B4': '×', 'F0B3': '≥', 'F0A3': '≤', 'F0B9': '≠', 'F0BB': '≈', 'F0D6': '√'}.get(kode.upper(), ''))
        return ''.join(keluar)

    def gaya(self, r):
        rpr = r.find(W + 'rPr')
        if rpr is None:
            return False, False, False
        def on(tag):
            el = rpr.find(tag)
            return el is not None and el.get(W + 'val', 'true') not in ('0', 'false', 'none')
        return on(W + 'b'), on(W + 'i'), on(W + 'strike')

    def paragraf(self, p):
        potong = []  # (teks, tebal, miring, coret) atau ('$..$', None)
        def rumus(om):
            # Objek persamaan kosong (sisa ketikan di Word) tidak ditulis dan tidak dihitung.
            isi = latex(om)
            if not isi.strip(): return
            self.jumlah_rumus += 1
            potong.append(('$' + isi + '$', None, None, None))
        def jalan(node):
            for c in node:
                if c.tag == W + 'r':
                    t = self.run_teks(c)
                    if t:
                        b, i, s = self.gaya(c)
                        potong.append((t, b, i, s))
                elif c.tag in (M + 'oMath',):
                    rumus(c)
                elif c.tag == M + 'oMathPara':
                    for om in c.iter(M + 'oMath'):
                        rumus(om)
                elif c.tag in (W + 'hyperlink', W + 'ins', W + 'smartTag', W + 'sdt', W + 'sdtContent', W + 'fldSimple', W + 'customXml'):
                    jalan(c)
        jalan(p)
        teks = []
        for t, b, i, s in potong:
            if b is None:
                teks.append(t)
                continue
            t = t.replace('$', r'\$')
            if (b or s) and t.strip():
                lead = t[:len(t) - len(t.lstrip())]
                trail = t[len(t.rstrip()):]
                inti = t.strip()
                if s: inti = '~~' + inti + '~~'
                if b: inti = '**' + inti + '**'
                t = lead + inti + trail
            teks.append(t)
        hasil = ''.join(teks)
        hasil = re.sub(r'\*\*(\s*)\*\*', r'\1', hasil)
        ppr = p.find(W + 'pPr')
        if ppr is not None:
            num = ppr.find(W + 'numPr')
            if num is not None:
                nid = val(num, W + 'numId')
                ilvl = int(val(num, W + 'ilvl', '0'))
                lab = self.nomor.label(nid, ilvl) if nid and nid != '0' else None
                if lab:
                    hasil = lab + ' ' + hasil
        return hasil

    def sel(self, tc):
        bagian = []
        for c in tc:
            if c.tag == W + 'p':
                bagian.append(self.paragraf(c))
            elif c.tag == W + 'tbl':
                bagian.append(' '.join(' / '.join(row) for row in self.tabel_baris(c)))
        return ' <br> '.join(x.strip() for x in bagian if x.strip()).replace('|', r'\|').replace('\n', ' <br> ')

    def tabel_baris(self, tbl):
        hasil = []
        for tr in tbl.findall(W + 'tr'):
            baris = []
            for tc in tr.findall(W + 'tc'):
                span = int(val(tc.find(W + 'tcPr'), W + 'gridSpan', '1') or 1)
                baris.append(self.sel(tc))
                baris.extend([''] * (span - 1))
            hasil.append(baris)
        return hasil

    def blok(self, body):
        keluar = []
        for el in body:
            if el.tag == W + 'p':
                keluar.append(self.paragraf(el))
            elif el.tag == W + 'tbl':
                rows = self.tabel_baris(el)
                if not rows:
                    continue
                lebar = max(len(r) for r in rows)
                rows = [r + [''] * (lebar - len(r)) for r in rows]
                md = ['| ' + ' | '.join(rows[0]) + ' |', '|' + ' :-: |' * lebar]
                md += ['| ' + ' | '.join(r) + ' |' for r in rows[1:]]
                keluar.append('\n'.join(md))
            elif el.tag == W + 'sdt':
                isi = el.find(W + 'sdtContent')
                if isi is not None:
                    keluar.extend(self.blok(isi))
        return keluar

    def jalankan(self):
        root = ET.fromstring(self.z.read('word/document.xml'))
        body = root.find(W + 'body')
        return '\n\n'.join(b for b in self.blok(body))


def main():
    KELUAR.mkdir(parents=True, exist_ok=True)
    laporan = {}
    target = sys.argv[1:] or [p.name for p in sorted(SUMBER.iterdir())]
    for nama in target:
        p = SUMBER / nama
        if p.suffix == '.docx':
            if (MEDIA / p.stem).exists():
                shutil.rmtree(MEDIA / p.stem)
            e = Ekstrak(p)
            md = e.jalankan()
            (KELUAR / (p.stem + '.md')).write_text(md, encoding='utf-8')
            laporan[p.stem] = {'format': 'docx', 'rumus': e.jumlah_rumus, 'gambar': e.jumlah_gambar}
        elif p.suffix == '.md':
            (KELUAR / p.name).write_text(p.read_text(encoding='utf-8'), encoding='utf-8')
            laporan[p.stem] = {'format': 'teks-drive', 'rumus': 0, 'gambar': 0}
    (KELUAR / 'laporan-ekstrak.json').write_text(json.dumps(laporan, indent=1), encoding='utf-8')
    for k, v in laporan.items():
        print(k[:12], v)


if __name__ == '__main__':
    main()
