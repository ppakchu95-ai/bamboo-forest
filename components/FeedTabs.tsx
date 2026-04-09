'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { label: '🔥 HOT', href: '/' },
  { label: '🆕 NEW', href: '/new' },
  { label: '🏆 LEGEND', href: '/legend' },
];

export default function FeedTabs() {
  const pathname = usePathname();

  return (
    <div className="flex gap-1 p-1 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      {TABS.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex-1 text-center py-2 px-3 rounded-md text-sm font-sans-kr transition-all duration-200 ${
              isActive
                ? 'text-accent-lime font-medium'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            style={isActive ? { backgroundColor: 'var(--bg-card)' } : {}}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
