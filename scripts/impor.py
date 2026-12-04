"""Urai references/md/*.md menjadi data/bank-acc.json dan data/laporan-impor.json.

Setiap baris dokumen di mapping (subtes × paket) diurai menjadi soal: Materi, tingkat, bentuk, stimulus, stem,
opsi/pernyataan, kunci, dan pembahasan. Materi dipetakan ke subbab mapping; yang tidak cocok dicatat, tidak ditebak.
"""
import hashlib
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
MD = AKAR / 'references' / 'md'
DATA = AKAR / 'data'
BS = chr(92)

# Kepala soal boleh diberi judul setelah tanda pisah: "Soal 3 — Perbandingan Senilai dan Tak Senilai".
HEAD = re.compile(r'^(?:#+\s*)?(?:\*\*)?\s*soal\s+(?:nomor\s+)?(\d+)\s*[.:]?\s*(?:[—–-]\s+[^*]*)?(?:\*\*)?\s*$', re.I)
OPSI = re.compile(r'^\(?([A-E])[.)]\s*(.*)$')
# "Chapter" dipakai sebagian guru sebagai pengganti label "Materi".
LABEL = re.compile(r'^\s*(materi|chapter|tingkat kesulitan|bentuk soal|jawaban|kunci jawaban|pembahasan)\b\s*(?:\([^)]*\))?\s*:?\s*(.*)$', re.I)


def bersih_bintang(s):
    return re.sub(r'\*\*', '', s).strip()


def lepas_escape(s):
    """Lepas escape markdown Drive di luar segmen $..$."""
    bagian = re.split(r'(\$[^$]+\$)', s)
    return ''.join(b if b.startswith('$') and b.endswith('$') and len(b) > 1 else re.sub(r'\\([\\`*_{}\[\]()#+\-.!|<>~=])', r'\1', b) for b in bagian)


def norm(s):
    s = unicodedata.normalize('NFKC', s or '').lower()
    s = re.sub(r'\$[^$]*\$', ' ', s)
    s = re.sub(r'[^a-z0-9 ]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


NOMOR_MENEMPEL = re.compile(r'(?:(?<=^)|(?<=[.!?…]\s)|(?<=[.!?…]["”’)]\s))(\d{1,2})(?=[A-Z"“*\\\[(])')


def nomor_kalimat(teks):
    """Nomor kalimat superskrip hilang pada ekspor teks Drive ("1Bank sampah ... 2Warga ...").
    Bila nomor yang menempel di awal kalimat berurutan dalam satu paragraf, tulis ulang sebagai "(1) Bank sampah"."""
    m = list(NOMOR_MENEMPEL.finditer(teks))
    n = [int(x.group(1)) for x in m]
    if len(n) < 2 or any(b != a + 1 for a, b in zip(n, n[1:])):
        return teks
    return NOMOR_MENEMPEL.sub(lambda x: f'({x.group(1)}) ', teks)


def ke_blok(baris):
    """Baris markdown -> Blok[] (p, tabel, gambar)."""
    blok, para, tabel = [], [], []
    def tutup_para():
        teks = ' '.join(x.strip() for x in para if x.strip())
        teks = re.sub(r'\s+', ' ', teks).strip()
        if teks:
            blok.append({'t': 'p', 'teks': nomor_kalimat(lepas_escape(teks))})
        para.clear()
    def tutup_tabel():
        rows = []
        for r in tabel:
            if re.fullmatch(r'\|?\s*(:?-+:?\s*\|\s*)+:?-*:?\s*\|?', r.strip()):
                continue
            inti = r.strip()
            if inti.startswith('|'): inti = inti[1:]
            if inti.endswith('|') and not inti.endswith(BS + '|'): inti = inti[:-1]
            sel = [lepas_escape(c.strip().replace(BS + '|', '|')) for c in re.split(r'(?<!\\)\|', inti)]
            rows.append([re.sub(r'\s*<br>\s*', ' / ', c) for c in sel])
        # Ekspor teks Drive menulis baris kepala kosong lalu kepala asli sebagai baris data.
        while rows and not any(c.strip() for c in rows[0]):
            rows.pop(0)
        if rows and any(any(c for c in r) for r in rows):
            blok.append({'t': 'tabel', 'baris': rows})
        tabel.clear()
    for l in baris:
        s = l.rstrip()
        if s.strip().startswith('|'):
            tutup_para(); tabel.append(s); continue
        if tabel:
            tutup_tabel()
        m = re.fullmatch(r'\s*!\[[^\]]*\]\(([^)]+)\)\s*', s)
        if m:
            tutup_para(); blok.append({'t': 'gambar', 'src': m.group(1)}); continue
        if not s.strip():
            tutup_para(); continue
        gambar = re.findall(r'!\[[^\]]*\]\(([^)]+)\)', s)
        if gambar:
            sisa = re.sub(r'!\[[^\]]*\]\([^)]+\)', ' ', s)
            para.append(sisa); tutup_para()
            for g in gambar: blok.append({'t': 'gambar', 'src': g})
            continue
        para.append(s)
    tutup_para()
    if tabel:
        tutup_tabel()
    return blok


def teks_blok(b):
    if b['t'] == 'p': return b['teks']
    if b['t'] == 'tabel': return ' | '.join(' '.join(r) for r in b['baris'])
    return b.get('src', '')


def tingkat(s):
    s = norm(s)
    for k in ('hots', 'sulit', 'sedang', 'mudah'):
        if k in s: return k
    return None


def bentuk(s):
    s = norm(s)
    if 'option' in s or 'pilihan ganda' in s: return 'pg'
    if 'short' in s or 'isian' in s: return 'isian'
    if 'table' in s or 'tabel' in s: return 'bs'
    return None


LABEL_BS = r'(tidak tepat|tidak sesuai|tidak akurat|tidak didukung|tidak benar|tidak|salah|false|tepat|sesuai|akurat|didukung|benar|true|ya)'


NEGASI = re.compile(r'\b(tidak|not|no|false|salah|bukan|inaccurate|incorrect|unsupported|unjustified|unreasonable|invalid)\b')


def item_jawaban(jawaban):
    a = re.split(r'(?i)\b(?:konsep|pembahasan|penjelasan)\b', bersih_bintang(jawaban))[0]
    a = re.sub(r'(?i)\b(pernyataan|statement|nomor|no\.)\s*', '', a)
    if re.search(r'\(?\b\d+\s*[.):]?\s*[A-Za-z]', a):
        bagian = re.split(r'\(?\b\d+\b\s*[.):]?\s*', a)
    else:
        bagian = re.split(r'[;,/]', a)
    return [p.strip(' ;,.-') for p in bagian if p.strip(' ;,.-')]


def kunci_bs(jawaban, kategori, n):
    """Kunci per pernyataan sebagai label kategori (mis. 'Benar', 'Tidak Sesuai', 'Text 1 only')."""
    # Cara 1: cari label kategori apa adanya, terpanjang lebih dulu (label bisa memuat angka, mis. "Text 1 only").
    pola = '|'.join(re.escape(k) for k in sorted(kategori, key=len, reverse=True))
    temu = re.findall(r'(?i)(?<![A-Za-z])(' + pola + r')(?![A-Za-z])', bersih_bintang(jawaban)) if pola else []
    if len(temu) == n:
        return [next(k for k in kategori if k.lower() == t.lower()) for t in temu]
    hasil = []
    for item in item_jawaban(jawaban):
        t = norm(item)
        cocok = [k for k in kategori if norm(k) == t]
        if not cocok:
            cocok = [k for k in sorted(kategori, key=len, reverse=True) if norm(k) and (t.startswith(norm(k)) or norm(k).startswith(t))]
        if cocok:
            hasil.append(cocok[0])
        elif len(kategori) == 2:
            hasil.append(kategori[1] if NEGASI.search(t) else kategori[0])
        else:
            return None
    return hasil if len(hasil) == n else None


def kategori_bs(calon, jawaban):
    """Kategori penilaian dari kepala kolom isian; tanpa kepala, ditebak dari kata pada jawaban; bawaan Benar/Salah."""
    if 2 <= len(calon) <= 4:
        return [c.title() if c.isupper() else c for c in calon]
    t = norm(jawaban)
    for pos, neg in (('sesuai', 'tidak sesuai'), ('akurat', 'tidak akurat'), ('didukung', 'tidak didukung'), ('tepat', 'tidak tepat'), ('ya', 'tidak')):
        if re.search(r'\b' + neg + r'\b', t) or re.search(r'\b' + pos + r'\b', t):
            return [pos.title(), neg.title()]
    return ['Benar', 'Salah']


def potong_soal(md):
    baris = md.split('\n')
    awal = [i for i, l in enumerate(baris) if HEAD.match(bersih_bintang(l)) or HEAD.match(l.strip())]
    potongan = []
    for k, i in enumerate(awal):
        j = awal[k + 1] if k + 1 < len(awal) else len(baris)
        nomor = int((HEAD.match(bersih_bintang(baris[i])) or HEAD.match(baris[i].strip())).group(1))
        potongan.append((nomor, baris[i + 1:j]))
    return potongan


def urai(nomor, baris):
    masalah = []
    meta, body, jawab, pemb = {}, [], [], []
    tahap = 'meta'
    for l in baris:
        polos = bersih_bintang(lepas_escape(l)).strip()
        m = LABEL.match(polos)
        kunci_label = m.group(1).lower() if m else None
        if kunci_label == 'chapter': kunci_label = 'materi'
        if tahap in ('meta', 'body') and kunci_label in ('materi', 'tingkat kesulitan', 'bentuk soal') and kunci_label not in meta:
            meta[kunci_label] = m.group(2).strip(); continue
        if tahap in ('meta', 'body') and kunci_label in ('jawaban', 'kunci jawaban'):
            if re.fullmatch(r'[.…_\s]+', m.group(2)):
                continue  # isian kosong untuk peserta, bukan kunci
            tahap = 'jawab'; jawab.append(m.group(2).strip()); continue
        if tahap in ('meta', 'body', 'jawab') and kunci_label == 'pembahasan':
            tahap = 'pemb'
            if m.group(2).strip(): pemb.append(l.split(':', 1)[-1] if ':' in l else '')
            continue
        if tahap == 'meta':
            if polos: tahap = 'body'
            else: continue
        if tahap == 'body': body.append(l)
        elif tahap == 'jawab':
            if polos and not jawab[0]: jawab.append(polos)
            elif polos and len(jawab) < 6 and re.match(r'^\(?\d', polos): jawab.append(polos)
            elif polos: tahap = 'pemb'; pemb.append(l)
        elif tahap == 'pemb': pemb.append(l)
    if not jawab:
        masalah.append('jawaban tidak ditemukan')
    jawaban = ' '.join(x for x in jawab if x).strip()
    return meta, body, jawaban, pemb, masalah


def pisah_opsi(body):
    """Cari blok opsi A–E terakhir di body. Kembalikan (stem_lines, opsi[])."""
    idx = []
    body = [re.sub(r'^(\s*(?:\*\*)?[A-E])\$\.\s*', r'\1. $', l) for l in body]
    for i, l in enumerate(body):
        m = OPSI.match(bersih_bintang(l).strip())
        if m: idx.append((i, m.group(1)))
    for k in range(len(idx) - 1, -1, -1):
        if idx[k][1] != 'A': continue
        urut = [x for x in idx[k:] if True]
        huruf = [h for _, h in urut]
        if huruf[:5] == ['A', 'B', 'C', 'D', 'E']:
            pos = [p for p, _ in urut[:5]]
            opsi = []
            for n, p in enumerate(pos):
                akhir = pos[n + 1] if n + 1 < 5 else len(body)
                bagian = [OPSI.match(bersih_bintang(body[p]).strip()).group(2)] + [x.strip() for x in body[p + 1:akhir] if x.strip()]
                if n == 4:
                    bagian = bagian[:1] + [x for x in bagian[1:] if x.startswith('![')]
                teks = ' '.join(bagian)
                teks = re.sub(r'!\[[^\]]*\]\(([^)]+)\)', r'![](\1)', teks)
                opsi.append(lepas_escape(re.sub(r'^\*\*|\*\*$', '', teks.strip())).strip())
            sisa_akhir = [x for x in body[pos[4] + 1:] if x.strip() and not x.strip().startswith('![')]
            return body[:pos[0]], opsi, sisa_akhir
    return body, None, []


def kunci_pg(jawaban):
    m = re.match(r'^\(?\s*([A-Ea-e])\b', bersih_bintang(jawaban).replace('$', ''))
    return 'ABCDE'.index(m.group(1).upper()) if m else None


def kosong(c):
    return re.fullmatch(r'[\s☐□○◯✓✔√xX\-.…()\[\]_]*', c or '') is not None


def ambil_pernyataan(stem_blok):
    """Tabel pernyataan terakhir di stem: kolom isian peserta kosong/centang, kolom pernyataan berisi teks terpanjang.
    Kembalikan (stem tanpa tabel, pernyataan, kategori dari kepala kolom isian)."""
    for i in range(len(stem_blok) - 1, -1, -1):
        b = stem_blok[i]
        if b['t'] != 'tabel' or len(b['baris']) < 2: continue
        kepala, badan = b['baris'][0], b['baris'][1:]
        ncol = max(len(r) for r in b['baris'])
        col_kosong = [j for j in range(ncol) if all(kosong(r[j]) if j < len(r) else True for r in badan)]
        isi = [j for j in range(ncol) if j not in col_kosong]
        if len(col_kosong) < 2 or not isi: continue
        kolom = max(isi, key=lambda j: sum(len(r[j]) for r in badan if j < len(r)))
        pernyataan = [re.sub(r'^\(?\d+[.)]\s*', '', r[kolom]).strip() for r in badan if kolom < len(r) and r[kolom].strip()]
        kategori = [re.sub(r'\*', '', kepala[j]).strip() for j in col_kosong if j < len(kepala) and kepala[j].strip()]
        kategori = [k for k in kategori if not re.match(r'(no|nomor|pernyataan|statement|prediction|kalimat)\b', norm(k))]
        return stem_blok[:i] + stem_blok[i + 1:], pernyataan, kategori
    return stem_blok, None, []


def peta_materi(materi, subtes, baris_subtes, override):
    if materi in override.get(subtes, {}):
        return override[subtes][materi]
    m = norm(materi)
    for awalan in ('literasi bahasa indonesia', 'literasi bahasa inggris', 'pemahaman bacaan dan menulis', 'pengetahuan dan pemahaman umum',
                   'penalaran umum', 'pengetahuan kuantitatif', 'penalaran matematika'):
        if m.startswith(awalan + ' '): m = m[len(awalan) + 1:]
    terbaik, skor_terbaik = None, 0.0
    tm = set(m.split())
    for b in baris_subtes:
        sub = norm(b['subbab'])
        lab = norm(b['label'])
        if m == lab or m.endswith(sub) and len(sub) >= 5 and (m == sub or m.endswith(' ' + sub)):
            skor = 2.0 + len(sub) / 100
        else:
            ts, tl = set(sub.split()), set(lab.split())
            skor = len(tm & ts) / max(len(ts), 1) * 0.7 + len(tm & tl) / max(len(tm | tl), 1) * 0.6
        if skor > skor_terbaik:
            terbaik, skor_terbaik = b['id'], skor
    return terbaik if skor_terbaik >= 0.75 else None


def sidik(*teks):
    return hashlib.sha1(norm(' '.join(teks)).encode()).hexdigest()[:16]


def stimulus_bersama(daftar):
    """Kelompokkan soal berurutan yang berbagi blok awal (stimulus)."""
    for i in range(len(daftar) - 1):
        a, b = daftar[i], daftar[i + 1]
        k = 0
        while k < min(len(a['_blok']), len(b['_blok'])) and norm(teks_blok(a['_blok'][k])) == norm(teks_blok(b['_blok'][k])) and norm(teks_blok(a['_blok'][k])):
            k += 1
        if k and sum(len(teks_blok(x)) for x in a['_blok'][:k]) >= 120:
            a['_bersama_next'] = k
    grup, i = [], 0
    while i < len(daftar):
        j = i
        while j < len(daftar) - 1 and daftar[j].get('_bersama_next'):
            j += 1
        grup.append(daftar[i:j + 1]); i = j + 1
    return grup


def main():
    mapping = json.loads((DATA / 'utbk-mapping.json').read_text(encoding='utf-8'))
    override = json.loads((DATA / 'peta-materi.json').read_text(encoding='utf-8')) if (DATA / 'peta-materi.json').exists() else {}
    # Subbab per soal untuk soal yang Materi-nya kosong di dokumen sumber (lihat catatan di berkasnya).
    peta_soal = json.loads((DATA / 'peta-soal.json').read_text(encoding='utf-8'))['soal'] if (DATA / 'peta-soal.json').exists() else {}
    info = {s['kode']: s for s in mapping['subtes']}
    baris_map = {}
    for b in mapping['baris']: baris_map.setdefault(b['subtes'], []).append(b)
    # Baris mapping yang kosong linknya tetapi soalnya ada di dokumen lain (mis. PK Paket 6 di dokumen PK Dhiyah).
    tambahan = json.loads((DATA / 'dokumen-tambahan.json').read_text(encoding='utf-8')) if (DATA / 'dokumen-tambahan.json').exists() else []
    for t in tambahan:
        for d in mapping['dokumen']:
            if d['subtes'] == t['subtes'] and d['paket'] == t['paket'] and not d['docId']:
                d['docId'], d['judul'] = t['docId'], t['judul']
    per_doc = {}
    for d in mapping['dokumen']:
        if d['docId']: per_doc.setdefault(d['docId'], []).append(d)
    semua, stimulus, lap_doc, tak_terpetakan = [], {}, [], {}
    for doc_id, rows in per_doc.items():
        f = MD / (doc_id + '.md')
        if not f.exists():
            for d in rows:
                lap_doc.append({'docId': doc_id, 'subtes': d['subtes'], 'paket': d['paket'], 'judul': d['judul'], 'guru': d['guru'], 'status': 'tidak-terbuka', 'jumlah': 0, 'diharapkan': info[d['subtes']]['soalTO'], 'masalah': ['dokumen belum dibagikan']})
            continue
        teks = f.read_text(encoding='utf-8')
        pot = potong_soal(teks)
        rows = sorted(rows, key=lambda d: d['paket'])
        # Pembagian per paket: ikut penomoran ulang (Soal 1 muncul lagi) bila ada, kalau tidak dibagi rata.
        restart = [i for i, (n, _) in enumerate(pot) if n == 1]
        if len(rows) > 1 and len(restart) == len(rows):
            batas = restart + [len(pot)]
            bagian = [pot[batas[k]:batas[k + 1]] for k in range(len(rows))]
        else:
            per = len(pot) // len(rows) if rows else 0
            bagian = [pot[k * per:(k + 1) * per] if k < len(rows) - 1 else pot[k * per:] for k in range(len(rows))]
        for d, pot_d in zip(rows, bagian):
            subtes = d['subtes']
            masalah_doc, daftar = [], []
            for urutan, (nomor, baris) in enumerate(pot_d, start=1):
                meta, body, jawaban, pemb, masalah = urai(nomor, baris)
                bt = bentuk(meta.get('bentuk soal', '')) or 'pg'
                stem_lines, opsi, sisa = (body, None, []) if bt != 'pg' else pisah_opsi(body)
                if bt == 'pg' and not opsi:
                    masalah.append('opsi A–E tidak ditemukan')
                stem_blok = ke_blok(stem_lines)
                pernyataan, kategori = None, None
                if bt == 'bs':
                    stem_blok, pernyataan, calon = ambil_pernyataan(stem_blok)
                    if not pernyataan: masalah.append('tabel pernyataan B/S tidak ditemukan')
                    kategori = kategori_bs(calon, jawaban)
                if bt == 'pg':
                    kunci = kunci_pg(jawaban)
                    if kunci is None: masalah.append(f'kunci pg tidak terbaca: {jawaban[:40]!r}')
                elif bt == 'bs':
                    kunci = kunci_bs(jawaban, kategori, len(pernyataan or []))
                    if kunci is None: masalah.append(f'kunci B/S tidak cocok dengan {len(pernyataan or [])} pernyataan {kategori}: {jawaban[:80]!r}')
                else:
                    # Short Answer dicocokkan dengan ketikan peserta: kunci teks polos, tanpa tanda $ rumus (4 Desember 2026).
                    kunci = lepas_escape(bersih_bintang(jawaban)).replace('$', '').strip().rstrip('.')
                    if not kunci: masalah.append('kunci isian kosong')
                materi = re.sub(r'\s+', ' ', bersih_bintang(meta.get('materi', ''))).strip()
                baris_id = peta_materi(materi, subtes, baris_map[subtes], override)
                diisi = peta_soal.get(f"{subtes}-P{d['paket']}-{urutan:02d}") if not baris_id else None
                if diisi: baris_id = diisi['barisId']
                if not baris_id:
                    tak_terpetakan.setdefault(subtes, {}).setdefault(materi, []).append(f"P{d['paket']}#{urutan}")
                tk = tingkat(meta.get('tingkat kesulitan', ''))
                if not tk: masalah.append('tingkat kesulitan kosong')
                pemb_blok = ke_blok(pemb)
                if not pemb_blok: masalah.append('pembahasan kosong')
                if sisa: masalah.append('ada teks setelah opsi E (diabaikan)')
                daftar.append({
                    'nomor': urutan, 'nomorAsli': nomor, '_blok': stem_blok, 'bentuk': bt, 'tingkat': tk or 'sedang', 'opsi': opsi,
                    'pernyataan': pernyataan, 'kunci': kunci, 'pembahasan': pemb_blok, 'materi': materi, 'barisId': baris_id, 'masalah': masalah,
                    'kategori': kategori, 'subbabDiisi': diisi['alasan'] if diisi else None,
                })
            for grup in stimulus_bersama(daftar):
                k = None
                if len(grup) > 1:
                    k = min(sum(1 for _ in range(min(len(a['_blok']), len(b['_blok']))) if True) for a, b in zip(grup, grup[1:]))
                    # panjang awalan bersama minimum di seluruh grup
                    k = len(grup[0]['_blok'])
                    for s in grup[1:]:
                        n = 0
                        while n < min(k, len(s['_blok'])) and norm(teks_blok(s['_blok'][n])) == norm(teks_blok(grup[0]['_blok'][n])): n += 1
                        k = n
                sid = None
                if k:
                    isi = grup[0]['_blok'][:k]
                    sid = f"{subtes}-P{d['paket']}-S{grup[0]['nomor']:02d}"
                    stimulus[sid] = {'id': sid, 'subtes': subtes, 'isi': isi, 'sidik': sidik(*(teks_blok(b) for b in isi))}
                for s in grup:
                    stem = s['_blok'][k:] if k else s['_blok']
                    if not stem:
                        stem = s['_blok'][-1:]
                        s['masalah'].append('stem kosong setelah stimulus dipisah')
                    soal = {
                        'id': f"{subtes}-P{d['paket']}-{s['nomor']:02d}", 'subtes': subtes, 'barisId': s['barisId'] or '',
                        'bentuk': s['bentuk'], 'tingkat': s['tingkat'], 'stem': stem, 'kunci': s['kunci'], 'pembahasan': s['pembahasan'],
                        'sumber': 'bank',
                        'asal': {'berkas': d['judul'], 'docId': doc_id, 'paket': d['paket'], 'nomor': s['nomor'], 'guru': d['guru'], 'materiAsli': s['materi']},
                        'label': {'revisi': bool(d['catatan']), 'inputSiadu': d['inputSiadu']},
                    }
                    if sid: soal['stimulusId'] = sid
                    if s['opsi']: soal['opsi'] = s['opsi']
                    if s['pernyataan']: soal['pernyataan'] = s['pernyataan']
                    if s['kategori']: soal['kategori'] = s['kategori']
                    if s['subbabDiisi']: soal['asal']['subbabDiisi'] = s['subbabDiisi']
                    isi_stim = ' '.join(teks_blok(b) for b in stimulus[sid]['isi']) if sid else ''
                    soal['sidik'] = sidik(isi_stim, *(teks_blok(b) for b in stem), *(s['opsi'] or []), *(s['pernyataan'] or []))
                    if s['masalah']: soal['_masalah'] = s['masalah']
                    semua.append(soal)
                    for msg in s['masalah']: masalah_doc.append(f"#{s['nomor']}: {msg}")
            lap_doc.append({'docId': doc_id, 'subtes': subtes, 'paket': d['paket'], 'judul': d['judul'], 'guru': d['guru'], 'status': 'terbaca',
                            'revisi': d['catatan'], 'inputSiadu': d['inputSiadu'], 'jumlah': len(pot_d), 'diharapkan': info[subtes]['soalTO'], 'masalah': masalah_doc})
    # duplikat
    lihat, duplikat = {}, []
    for s in semua:
        if s['sidik'] in lihat: duplikat.append([lihat[s['sidik']], s['id']])
        else: lihat[s['sidik']] = s['id']
    masalah_soal = {s['id']: s.pop('_masalah') for s in semua if '_masalah' in s}
    bank = {'versi': 1, 'dibuat': datetime.now(timezone.utc).isoformat(timespec='seconds'), 'soal': semua, 'stimulus': stimulus}
    (DATA / 'bank-acc.json').write_text(json.dumps(bank, ensure_ascii=False), encoding='utf-8')
    per_subbab = {}
    for s in semua:
        if s['barisId']: per_subbab[s['barisId']] = per_subbab.get(s['barisId'], 0) + 1
    laporan = {'dibuat': bank['dibuat'], 'jumlahSoal': len(semua), 'jumlahStimulus': len(stimulus), 'dokumen': lap_doc,
               'perSubbab': per_subbab, 'tidakTerpetakan': tak_terpetakan, 'duplikat': duplikat, 'masalahSoal': masalah_soal}
    (DATA / 'laporan-impor.json').write_text(json.dumps(laporan, ensure_ascii=False, indent=1), encoding='utf-8')
    print('soal:', len(semua), '| stimulus:', len(stimulus), '| duplikat:', len(duplikat), '| soal bermasalah:', len(masalah_soal))
    for d in lap_doc:
        tanda = '' if d['jumlah'] == d['diharapkan'] else '  <-- jumlah beda'
        print(f"  {d['subtes']} P{d['paket']} {d['status']}: {d['jumlah']}/{d['diharapkan']} soal, {len(d['masalah'])} masalah{tanda}")
    n_tt = sum(len(v) for v in tak_terpetakan.values())
    print('materi tak terpetakan:', n_tt)
    for st, v in tak_terpetakan.items():
        for materi, posisi in v.items(): print(f'   {st}: {materi!r} {posisi[:4]}')


if __name__ == '__main__':
    main()
