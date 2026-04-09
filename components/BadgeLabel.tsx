import { Badge } from '@/types';

const BADGE_STYLES: Record<Badge['type'], string> = {
  hot: 'text-reaction-hot',
  sad: 'text-reaction-empathy',
  shocking: 'text-reaction-empathy',
  funny: 'text-reaction-meme',
};

interface BadgeLabelProps {
  badge: Badge;
}

export default function BadgeLabel({ badge }: BadgeLabelProps) {
  return (
    <span
      className={`text-xs font-sans-kr px-2 py-0.5 rounded-full border border-bamboo ${BADGE_STYLES[badge.type]}`}
    >
      {badge.label}
    </span>
  );
}
