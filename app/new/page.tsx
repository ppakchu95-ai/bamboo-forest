'use client';

import { useEffect, useState } from 'react';
import { getNewFeed } from '@/lib/confessions';
import { Confession } from '@/types';
import ConfessionCard from '@/components/ConfessionCard';
import FeedTabs from '@/components/FeedTabs';
import SkeletonCard from '@/components/SkeletonCard';

export default function NewFeedPage() {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNewFeed()
      .then((result) => setConfessions(result.confessions))
      .catch((err) => console.error('Failed to load feed:', err))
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
            아직 아무도 고백하지 않았어요.
          </p>
          <p className="text-text-muted font-sans-kr text-sm mt-1">
            첫 번째가 되어보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {confessions.map((confession, index) => (
            <ConfessionCard
              key={confession.id}
              confession={confession}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
