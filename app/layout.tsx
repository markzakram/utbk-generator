import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import 'katex/dist/katex.min.css';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-jakarta' });

export const metadata: Metadata = {
  title: 'UTBK Generator 2027',
  description: 'Susun paket tryout dan latsol UTBK SNBT 2027 dari soal ACC, variasi lokal, dan soal AI yang sudah ditelaah.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className={jakarta.variable}><body>{children}</body></html>;
}
