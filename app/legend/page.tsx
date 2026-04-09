'use client';

import { useEffect, useState } from 'react';
import { getLegendFeed } from '@/lib/confessions';
import { Confession } from '@/types';
import ConfessionCard from '@/components/ConfessionCard';
import FeedTabs from '@/components/FeedTabs';
import SkeletonCard from '@/components/SkeletonCard';

export default function LegendFeedPage() {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLegendFeed()
      .then(setConfessions)
      .catch((err) => console.error('Failed to load legend feed:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-lg mx-auto px-4">
      <div className="mb-6">
        <FeedTabs />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : confessions.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-muted font-sans-kr text-sm">
            오늘의 레전드가 아직 없어요.
          </p>
          <p className="text-text-muted font-sans-kr text-sm mt-1">
            레전드 반응을 많이 받은 고백이 여기 표시됩니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {confessions.map((confession, index) => (
            <ConfessionCard
              key={confession.id}
              confession={confession}
              index={index}
              badge={index === 0 ? { type: 'funny', label: '😂 오늘의 레전드' } : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
