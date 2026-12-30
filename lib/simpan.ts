import type { Batch, Pengaturan } from './types';

/** Penyimpanan peramban: batch di IndexedDB, pengaturan di localStorage. Semua akses dibungkus try/catch. */
const DB = 'utbk-generator', STORE = 'batch', VERSI = 1;
const KUNCI_PENGATURAN = 'utbk-pengaturan-v1', KUNCI_TERAKHIR = 'utbk-batch-terakhir';

function buka(): Promise<IDBDatabase> {
  return new Promise((ok, gagal) => {
    const req = indexedDB.open(DB, VERSI);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' }); };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => gagal(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, kerja: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await buka();
  return new Promise((ok, gagal) => {
    const req = kerja(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => ok(req.result);
    req.onerror = () => gagal(req.error);
  });
}

export async function simpanBatch(b: Batch) {
  try { await tx('readwrite', (s) => s.put(b)); localStorage.setItem(KUNCI_TERAKHIR, b.id); } catch { /* penyimpanan tidak tersedia */ }
}
export async function hapusBatch(id: string) {
  try { await tx('readwrite', (s) => s.delete(id)); } catch { /* abaikan */ }
}
export async function daftarBatch(): Promise<Batch[]> {
  try { return ((await tx('readonly', (s) => s.getAll())) as Batch[]).sort((a, b) => b.dibuat.localeCompare(a.dibuat)); } catch { return []; }
}
export async function bacaBatch(id: string): Promise<Batch | null> {
  try { return ((await tx('readonly', (s) => s.get(id))) as Batch) ?? null; } catch { return null; }
}
export async function batchTerakhir(): Promise<Batch | null> {
  try {
    const id = localStorage.getItem(KUNCI_TERAKHIR);
    return id ? await bacaBatch(id) : null;
  } catch { return null; }
}
export function bacaPengaturan(): Pengaturan | null {
  try { const t = localStorage.getItem(KUNCI_PENGATURAN); return t ? JSON.parse(t) : null; } catch { return null; }
}
export function simpanPengaturan(p: Pengaturan) {
  try { localStorage.setItem(KUNCI_PENGATURAN, JSON.stringify(p)); } catch { /* abaikan */ }
}
