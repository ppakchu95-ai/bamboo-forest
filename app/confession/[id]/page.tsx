'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { getConfessionById, getRecentReactions, addReaction, reportConfession } from '@/lib/confessions';
import { Confession, Reaction, ReactionCount } from '@/types';
import { REACTION_EMOJI_MAP } from '@/lib/reactions';
import ExpiryTimer from '@/components/ExpiryTimer';
import ReactionComposer from '@/components/ReactionComposer';
import SkeletonCard from '@/components/SkeletonCard';
import Image from 'next/image';

export default function ConfessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [confession, setConfession] = useState<Confession | null>(null);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [localReactions, setLocalReactions] = useState<ReactionCount | null>(null);
  const [loading, setLoading] = useState(true);
  const [reported, setReported] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [conf, reacts] = await Promise.all([
        getConfessionById(id),
        getRecentReactions(id),
      ]);
      setConfession(conf);
      setReactions(reacts);
      if (conf) setLocalReactions(conf.reactions);
    } catch (err) {
      console.error('Failed to load confession:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReaction = async (type: keyof ReactionCount) => {
    if (!localReactions) return;
    setLocalReactions((prev) => prev ? { ...prev, [type]: prev[type] + 1 } : prev);
    try {
      await addReaction(id, type);
    } catch {
      setLocalReactions((prev) => prev ? { ...prev, [type]: prev[type] - 1 } : prev);
    }
  };

  const handleComposedReaction = (type: keyof ReactionCount) => {
    setLocalReactions((prev) => prev ? { ...prev, [type]: prev[type] + 1 } : prev);
    getRecentReactions(id).then(setReactions);
  };

  const handleReport = async () => {
    if (reported) return;
    try {
      await reportConfession(id);
      setReported(true);
    } catch (err) {
      console.error('Failed to report:', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4">
        <SkeletonCard />
      </div>
    );
  }

  if (!confession) {
    return (
      <div className="max-w-lg mx-auto px-4 text-center py-20">
        <p className="text-text-muted font-sans-kr">이 고백은 바람에 사라졌습니다.</p>
        <button
          onClick={() => router.push('/')}
          className="mt-4 text-accent-lime font-sans-kr text-sm"
        >
          피드로 돌아가기
        </button>
      </div>
    );
  }

  const reactionButtons: { type: keyof ReactionCount; emoji: string }[] = [
    { type: 'empathy', emoji: REACTION_EMOJI_MAP.empathy },
    { type: 'crossed', emoji: REACTION_EMOJI_MAP.crossed },
    { type: 'shocked', emoji: REACTION_EMOJI_MAP.shocked },
    { type: 'legend', emoji: REACTION_EMOJI_MAP.legend },
  ];

  return (
    <div className="max-w-lg mx-auto px-4">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="mb-4 text-text-secondary font-sans-kr text-sm hover:text-text-primary transition-colors"
      >
        ← 뒤로가기
      </button>

      {/* Confession card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="rounded-xl border border-bamboo p-6"
        style={{ backgroundColor: 'var(--bg-card)' }}
      >
        <div className="flex items-center justify-between mb-4">
          {confession.emotionTag && (
            <span className="text-sm font-sans-kr text-text-secondary">
              {confession.emotionTag}
            </span>
          )}
          <ExpiryTimer expiresAt={confession.expiresAt} />
        </div>

        <p
          className="font-serif-kr text-text-primary mb-4 whitespace-pre-wrap break-words"
          style={{ fontWeight: 300, lineHeight: 1.9, fontSize: '1.1rem' }}
        >
          {confession.text}
        </p>

        {confession.imageUrl && (
          <div className="mb-4 rounded-lg overflow-hidden">
            <Image
              src={confession.imageUrl}
              alt="고백 이미지"
              width={600}
              height={400}
              className="w-full h-auto object-cover rounded-lg"
              style={{ maxHeight: '400px' }}
            />
          </div>
        )}

        {/* Reaction buttons */}
        <div className="border-t border-bamboo pt-4 flex gap-3">
          {localReactions && reactionButtons.map(({ type, emoji }) => (
            <motion.button
              key={type}
              whileTap={{ scale: 0.92 }}
              onClick={() => handleReaction(type)}
              className="flex items-center gap-1.5 text-sm font-sans-kr text-text-secondary hover:text-text-primary transition-colors px-3 py-2 rounded-lg hover:bg-bg-secondary"
            >
              <span className="text-base">{emoji}</span>
              <span>{localReactions[type]}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Report button */}
      <div className="mt-3 text-right">
        <button
          onClick={handleReport}
          className={`text-xs font-sans-kr transition-colors ${
            reported ? 'text-reaction-hot' : 'text-text-muted hover:text-text-secondary'
          }`}
        >
          {reported ? '신고됨 ✓' : '🚨 신고'}
        </button>
      </div>

      {/* Divider */}
      <div className="border-t border-bamboo my-6" />

      {/* Reaction composer */}
      <ReactionComposer confessionId={id} onReactionAdded={handleComposedReaction} />

      {/* Recent reactions */}
      {reactions.length > 0 && (
        <div className="mt-6 space-y-2">
          <p className="text-xs text-text-muted font-sans-kr mb-3">최근 반응</p>
          {reactions.map((reaction) => (
            <motion.div
              key={reaction.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 py-2 px-3 rounded-lg"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <span className="text-sm">
                {REACTION_EMOJI_MAP[reaction.emojiType]}
              </span>
              <span className="text-sm font-sans-kr text-text-secondary">
                {reaction.composedText}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
