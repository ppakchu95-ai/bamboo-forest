import { ReactionCount } from '@/types';

export function calculateHotScore(reactions: ReactionCount, createdAt: Date): number {
  const weighted =
    reactions.empathy * 1 +
    reactions.crossed * 1.5 +
    reactions.shocked * 1.2 +
    reactions.legend * 2;

  const ageHours = (Date.now() - createdAt.getTime()) / 3_600_000;
  return weighted / Math.pow(ageHours + 2, 1.5);
}
