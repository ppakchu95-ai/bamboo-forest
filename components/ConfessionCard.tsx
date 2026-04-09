'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Confession, Badge, ReactionCount } from '@/types';
import { addReaction } from '@/lib/confessions';
import { REACTION_EMOJI_MAP } from '@/lib/reactions';
import ExpiryTimer from './ExpiryTimer';
import BadgeLabel from './BadgeLabel';
import Image from 'next/image';

interface ConfessionCardProps {
  confession: Confession;
  badge?: Badge;
  index?: number;
  disableLink?: boolean;
}

export default function ConfessionCard({ confession, badge, index = 0, disableLink = false }: ConfessionCardProps) {
  const router = useRouter();
  const [reactions, setReactions] = useState<ReactionCount>(confession.reactions);
  const [animatingBtn, setAnimatingBtn] = useState<string | null>(null);

  const handleReaction = async (e: React.MouseEvent, type: keyof ReactionCount) => {
    e.stopPropagation();
    e.preventDefault();
    setReactions((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    setAnimatingBtn(type);
    setTimeout(() => setAnimatingBtn(null), 300);
    try {
      await addReaction(confession.id, type);
    } catch {
      setReactions((prev) => ({ ...prev, [type]: prev[type] - 1 }));
    }
  };

  const handleCardClick = () => {
    if (!disableLink) {
      router.push(`/confession/${confession.id}`);
    }
  };

  const reactionButtons: { type: keyof ReactionCount; emoji: string }[] = [
    { type: 'empathy', emoji: REACTION_EMOJI_MAP.empathy },
    { type: 'crossed', emoji: REACTION_EMOJI_MAP.crossed },
    { type: 'shocked', emoji: REACTION_EMOJI_MAP.shocked },
    { type: 'legend', emoji: REACTION_EMOJI_MAP.legend },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut', delay: index * 0.05 }}
      onClick={handleCardClick}
      className={`rounded-xl border border-bamboo p-5 transition-all duration-200 ${
        disableLink ? '' : 'cursor-pointer hover:border-accent-green/40'
      }`}
      style={{ backgroundColor: 'var(--bg-card)' }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {badge && <BadgeLabel badge={badge} />}
          {confession.emotionTag && (
            <span className="text-xs font-sans-kr text-text-secondary">
              {confession.emotionTag}
            </span>
          )}
        </div>
        <ExpiryTimer expiresAt={confession.expiresAt} />
      </div>

      {/* Confession text */}
      <p
        className="font-serif-kr text-text-primary mb-4 whitespace-pre-wrap break-words"
        style={{ fontWeight: 300, lineHeight: 1.9, fontSize: '1rem' }}
      >
        {confession.text}
      </p>

      {/* Image */}
      {confession.imageUrl && (
        <div className="mb-4 rounded-lg overflow-hidden relative" style={{ maxHeight: '300px' }}>
          <Image
            src={confession.imageUrl}
            alt="고백 이미지"
            width={600}
            height={300}
            className="w-full h-auto object-cover rounded-lg"
            style={{ maxHeight: '300px' }}
          />
        </div>
      )}

      {/* Reaction buttons */}
      <div className="border-t border-bamboo pt-3 flex gap-3">
        {reactionButtons.map(({ type, emoji }) => (
          <motion.button
            key={type}
            whileTap={{ scale: 0.92 }}
            animate={animatingBtn === type ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.3 }}
            onClick={(e) => handleReaction(e, type)}
            className="flex items-center gap-1 text-sm font-sans-kr text-text-secondary hover:text-text-primary transition-colors px-2 py-1 rounded-md hover:bg-bg-secondary"
          >
            <span>{emoji}</span>
            <span>{reactions[type]}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
