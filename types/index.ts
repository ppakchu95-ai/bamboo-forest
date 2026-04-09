import { Timestamp } from 'firebase/firestore';

export interface Confession {
  id: string;
  text: string;               // 최대 200자
  imageUrl?: string;          // Firebase Storage URL
  emotionTag?: EmotionTag;
  reactions: ReactionCount;
  hotScore: number;
  createdAt: Timestamp;
  expiresAt: Timestamp;       // createdAt + 72시간
  reportCount: number;
  isDeleted: boolean;
}

export type EmotionTag = '💔 관계' | '😈 욕망' | '😶 비밀' | '😞 후회' | '🔥 논란';

export interface ReactionCount {
  empathy: number;    // 🤍 공감
  crossed: number;    // 🔥 선 넘음
  shocked: number;    // 😮 충격
  legend: number;     // 😂 레전드
}

export interface Reaction {
  id: string;
  confessionId: string;
  composedText: string;
  emojiType: keyof ReactionCount;
  createdAt: Timestamp;
}

export interface Badge {
  type: 'hot' | 'sad' | 'shocking' | 'funny';
  label: string;
}
