import type { Metadata } from 'next';
import { Noto_Serif_KR, Noto_Sans_KR } from 'next/font/google';
import './globals.css';
import Navigation from '@/components/Navigation';

const notoSerifKR = Noto_Serif_KR({
  subsets: ['latin'],
  weight: ['300', '400'],
  variable: '--font-noto-serif-kr',
  display: 'swap',
});

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-noto-sans-kr',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '🎋 바람 부는 대나무 숲',
  description: '말하지 못한 이야기를 바람에 흘려보내세요',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" className={`${notoSerifKR.variable} ${notoSansKR.variable}`}>
      <body className="font-sans-kr min-h-screen">
        <Navigation />
        <main className="pb-20 md:pb-8 pt-4 md:pt-20">
          {children}
        </main>
      </body>
    </html>
  );
}
