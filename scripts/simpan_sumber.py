"""Simpan hasil unduhan Google Drive (JSON keluaran konektor) ke references/sumber/.

download_file_content -> {content (base64), id, ...} -> <docId>.docx
read_file_content     -> {fileContent, title, ...}   -> <docId>.md  (dokumen kecil tanpa rumus/gambar)
Isi berkas hanya didekode dan ditulis; tidak ada yang dijalankan.
"""
import base64
import json
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
TUJUAN = AKAR / 'references' / 'sumber'
# read_file_content tidak membawa id; judul Drive dipetakan ke id secara eksplisit.
TEKS = {
    'Faqih_Pengetahuan dan Pemahaman Umum_Paket 1_20 Soal.docx': '1LuMZg6X2V-9w2vQKsXVsDQL6TZNOlh55',
    'Faqih_Pengetahuan dan Pemahaman Umum_Paket 2_20 Soal': '1o0FAuyJaByd1q49WawB3SE0jrrvE6H1-',
    'Faqih_Pengetahuan dan Pemahaman Umum_Paket 3_20 Soal.docx': '17Kry96CxSn76J_iZU8fGvrlx5Xu4qxEg',
    'Meytha_PBM_20 Soal.docx': '1LxJg_mUoPB9EOqTqj0zV2I3ztFQAHWQL',
    'Adinda_PBM_20 Soal.docx': '1TsPzUXFusX1iG8BZnJHMjVaPZDplZ18g',
    'Saiyidinal_PBM_20 Soal.docx': '1y1lp6IZFQSv9V8ErGKEimJo1oOHQjzBo',
    'LBI - Faqih.docx': '11vfn_QcP242CtNwrhRVhAcZttk5Y7BxP',
    'Tryout UTBK PBM - 20 Soal': '1QYeNMe7xb5V9f0u9Uf008JqRUe1ydELMcFWyocXZvOs',
    'LBE - Faqih.docx': '14SB7aswtrIuXsFgeXa2CIPoZ7MybW_85',
}


def main():
    folder = Path(sys.argv[1])
    TUJUAN.mkdir(parents=True, exist_ok=True)
    mapping = json.loads((AKAR / 'data' / 'utbk-mapping.json').read_text(encoding='utf-8'))
    perlu = {d['docId'] for d in mapping['dokumen'] if d['docId']}
    judul = {}
    for f in sorted(folder.glob('mcp-*download_file_content*.txt')):
        d = json.loads(f.read_text(encoding='utf-8'))
        if d.get('id') in perlu:
            (TUJUAN / (d['id'] + '.docx')).write_bytes(base64.b64decode(d['content']))
            judul[d['id']] = d.get('title')
    for f in sorted(folder.glob('mcp-*read_file_content*.txt')):
        d = json.loads(f.read_text(encoding='utf-8'))
        doc_id = TEKS.get(d.get('title'))
        if doc_id and not (TUJUAN / (doc_id + '.docx')).exists():
            (TUJUAN / (doc_id + '.md')).write_text(d['fileContent'], encoding='utf-8')
            judul[doc_id] = d.get('title')
    (TUJUAN / 'judul.json').write_text(json.dumps(judul, ensure_ascii=False, indent=1), encoding='utf-8')
    ada = {p.stem for p in TUJUAN.iterdir() if p.suffix in ('.docx', '.md')}
    print('tersimpan:', len(ada), 'dari', len(perlu))
    for doc_id in sorted(perlu - ada):
        baris = [d for d in mapping['dokumen'] if d['docId'] == doc_id][0]
        print('  belum ada:', baris['subtes'], 'paket', baris['paket'], baris['judul'])


if __name__ == '__main__':
    main()
