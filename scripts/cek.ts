/** Pencatat hasil pemeriksaan bersama untuk semua skrip verify. */
let lulus = 0;
const gagal: string[] = [];

export function cek(kondisi: unknown, pesan: string) {
  if (kondisi) lulus++;
  else gagal.push(pesan);
}

export function selesai(nama: string) {
  for (const g of gagal.slice(0, 40)) console.error('  GAGAL ' + g);
  if (gagal.length > 40) console.error(`  … dan ${gagal.length - 40} kegagalan lain`);
  console.log(`${nama}: ${lulus} lulus, ${gagal.length} gagal`);
  if (gagal.length) process.exit(1);
}
