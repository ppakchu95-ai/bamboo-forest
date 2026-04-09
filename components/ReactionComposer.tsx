'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { REACTION_WORDS, REACTION_EMOJI_MAP, REACTION_LABEL_MAP } from '@/lib/reactions';
import { addComposedReaction } from '@/lib/confessions';
import { ReactionCount } from '@/types';

interface ReactionComposerProps {
  confessionId: string;
  onReactionAdded?: (type: keyof ReactionCount) => void;
}

export default function ReactionComposer({ confessionId, onReactionAdded }: ReactionComposerProps) {
  const [subject, setSubject] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [emojiType, setEmojiType] = useState<keyof ReactionCount>('empathy');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const composedText = [subject, intensity, verdict].filter(Boolean).join(' ');
  const canSubmit = subject && intensity && verdict && !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await addComposedReaction(confessionId, composedText, emojiType);
      onReactionAdded?.(emojiType);
      setSubmitted(true);
      setTimeout(() => {
        setSubject(null);
        setIntensity(null);
        setVerdict(null);
        setSubmitted(false);
      }, 1500);
    } catch (err) {
      console.error('Failed to submit reaction:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const PillRow = ({
    label,
    words,
    selected,
    onSelect,
  }: {
    label: string;
    words: string[];
    selected: string | null;
    onSelect: (w: string) => void;
  }) => (
    <div className="mb-3">
      <p className="text-xs text-text-muted font-sans-kr mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {words.map((word) => (
          <button
            key={word}
            onClick={() => onSelect(word === selected ? '' : word)}
            className={`px-3 py-1.5 rounded-full text-sm font-sans-kr transition-all duration-200 border ${
              word === selected
                ? 'border-accent-lime text-accent-lime bg-accent-lime/10'
                : 'border-bamboo text-text-secondary hover:border-accent-green hover:text-text-primary'
            }`}
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );

  const emojiTypes: (keyof ReactionCount)[] = ['empathy', 'crossed', 'shocked', 'legend'];

  return (
    <div
      className="rounded-xl border border-bamboo p-4"
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      <p className="text-sm font-sans-kr text-text-primary mb-4 font-medium">반응 조합하기</p>

      <PillRow label="주어" words={REACTION_WORDS.subject} selected={subject} onSelect={(w) => setSubject(w || null)} />
      <PillRow label="정도" words={REACTION_WORDS.intensity} selected={intensity} onSelect={(w) => setIntensity(w || null)} />
      <PillRow label="판정" words={REACTION_WORDS.verdict} selected={verdict} onSelect={(w) => setVerdict(w || null)} />

      {/* Preview */}
      {composedText && (
        <div
          className="mt-3 p-3 rounded-lg text-center font-sans-kr text-text-primary"
          style={{ backgroundColor: 'var(--bg-card)' }}
        >
          &ldquo;{composedText}&rdquo;
        </div>
      )}

      {/* Emoji type selector */}
      <div className="mt-4 mb-4">
        <p className="text-xs text-text-muted font-sans-kr mb-2">반응 타입</p>
        <div className="flex gap-2">
          {emojiTypes.map((type) => (
            <button
              key={type}
              onClick={() => setEmojiType(type)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-sans-kr transition-all border ${
                type === emojiType
                  ? 'border-accent-lime text-accent-lime bg-accent-lime/10'
                  : 'border-bamboo text-text-secondary hover:border-accent-green'
              }`}
            >
              {REACTION_EMOJI_MAP[type]} {REACTION_LABEL_MAP[type]}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <motion.button
        whileTap={{ scale: 0.92 }}
        animate={submitted ? { scale: [1, 1.1, 1] } : {}}
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`w-full py-3 rounded-lg font-sans-kr text-sm transition-all duration-200 ${
          canSubmit
            ? 'bg-accent-green text-text-primary hover:bg-accent-green/80'
            : 'bg-bg-card text-text-muted cursor-not-allowed'
        }`}
      >
        {submitted ? '반응이 남겨졌습니다 ✨' : isSubmitting ? '보내는 중...' : '반응 남기기'}
      </motion.button>
    </div>
  );
}
