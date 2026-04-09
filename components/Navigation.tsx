'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const MOBILE_TABS = [
  { label: '🔥', sublabel: 'HOT', href: '/' },
  { label: '🆕', sublabel: 'NEW', href: '/new' },
  { label: '✏️', sublabel: '고백', href: '/write' },
  { label: '🏆', sublabel: 'LEGEND', href: '/legend' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop header */}
      <header
        className="hidden md:flex fixed top-0 inset-x-0 z-50 items-center justify-between px-6 py-3 border-b border-bamboo"
        style={{ backgroundColor: 'var(--bg-primary)', backdropFilter: 'blur(12px)' }}
      >
        <Link href="/" className="text-lg font-sans-kr font-medium text-text-primary">
          🎋 대나무숲
        </Link>
        <Link
          href="/write"
          className="px-4 py-2 rounded-lg text-sm font-sans-kr bg-accent-green text-text-primary hover:bg-accent-green/80 transition-colors"
        >
          고백 남기기
        </Link>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-bamboo flex"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        {MOBILE_TABS.map((tab) => {
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center py-2 text-xs font-sans-kr transition-colors ${
                isActive ? 'text-accent-lime' : 'text-text-muted'
              }`}
            >
              <span className="text-lg">{tab.label}</span>
              <span>{tab.sublabel}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
