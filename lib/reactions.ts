export const REACTION_WORDS = {
  subject: ['너', '이건', '진짜', '솔직히', '이 상황', '나라면'],
  intensity: ['완전', '진짜', '좀', '약간', '엄청', '생각보다'],
  verdict: [
    '선 넘음', '레전드', '양심 어디', '이해한다',
    '힘들었겠다', '공감됨', '미쳤다', '영화다',
    '괜찮아', '다들 그래', '아직 늦지 않았어',
    '어쩔 수 없었겠지', '나쁜 사람 아니야', '잘못됐어'
  ],
};

export const REACTION_EMOJI_MAP = {
  empathy: '🤍',
  crossed: '🔥',
  shocked: '😮',
  legend: '😂',
} as const;

export const REACTION_LABEL_MAP = {
  empathy: '공감',
  crossed: '선 넘음',
  shocked: '충격',
  legend: '레전드',
} as const;
