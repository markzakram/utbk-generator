import os from 'node:os';

// Next 16 memblokir sumber dev dari alamat selain localhost; IPv4 komputer ini diizinkan agar bisa dibuka dari jaringan kantor.
const ipKomputerIni = Object.values(os.networkInterfaces())
  .flat()
  .filter((a) => a && (a.family === 'IPv4' || a.family === 4) && !a.internal)
  .map((a) => a.address);

// Header keamanan untuk semua jalur. CSP tidak membatasi script/style (Next dan KaTeX memakai gaya sebaris); yang dikunci
// hanya pembingkaian (anti-clickjacking), tag <base>, plugin, dan tujuan form. X-Robots-Tag menjaga situs tidak diindeks.
const headerKeamanan = [
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  allowedDevOrigins: ipKomputerIni,
  async headers() {
    return [{ source: '/:path*', headers: headerKeamanan }];
  },
};
export default nextConfig;
