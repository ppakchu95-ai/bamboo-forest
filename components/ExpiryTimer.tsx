'use client';

import { useEffect, useState } from 'react';
import { Timestamp } from 'firebase/firestore';

interface ExpiryTimerProps {
  expiresAt: Timestamp;
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return '만료됨';
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}시간 후 사라집니다`;
  return `${minutes}분 후 사라집니다`;
}

export default function ExpiryTimer({ expiresAt }: ExpiryTimerProps) {
  const [remaining, setRemaining] = useState<number>(
    expiresAt.toMillis() - Date.now()
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(expiresAt.toMillis() - Date.now());
    }, 60000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const isUrgent = remaining < 12 * 60 * 60 * 1000;

  return (
    <span
      className="text-xs font-sans-kr"
      style={{ color: isUrgent ? 'var(--reaction-hot)' : 'var(--text-muted)' }}
    >
      🌙 {formatRemaining(remaining)}
    </span>
  );
}
