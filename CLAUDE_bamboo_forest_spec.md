# 🎋 바람 부는 대나무 숲 — Claude Code 개발 스펙 v1.0

## 프로젝트 개요

익명 고백 플랫폼. 사용자가 현실에서 말하지 못한 이야기를 익명으로 올리고, 다른 유저는 자유 댓글 없이 **상용구 조합 반응**으로만 응답한다. 모든 고백은 72시간 후 자동 삭제된다.

**핵심 슬로건**: "말하지 못한 이야기를 바람에 흘려보내세요"

---

## 기술 스택

- **Frontend**: Next.js 14 (App Router)
- **Backend/DB**: Firebase (Firestore + Storage + Functions)
- **스타일링**: Tailwind CSS
- **배포**: Vercel
- **언어**: TypeScript

---

## 디자인 시스템

### 컨셉
**어둡고 자연적인 대나무 숲 감성**. 밤의 대나무 숲처럼 어둡고 조용하지만 바람이 지나가는 느낌. 고요함 속의 비밀스러움.

### 컬러 팔레트
```css
--bg-primary: #0a0f0a;        /* 거의 검정에 가까운 짙은 녹색 */
--bg-secondary: #111a11;      /* 카드 배경 */
--bg-card: #162016;           /* 고백 카드 */
--accent-green: #4a7c4a;      /* 대나무 녹색 */
--accent-lime: #8bc34a;       /* 포인트 라임 */
--text-primary: #e8f5e8;      /* 연한 녹백색 */
--text-secondary: #7a9e7a;    /* 흐린 녹색 */
--text-muted: #3d5c3d;        /* 매우 흐린 */
--reaction-hot: #ff6b35;      /* 선 넘음 오렌지 */
--reaction-empathy: #7eb8f7;  /* 공감 파랑 */
--reaction-meme: #ffd166;     /* 밈/레전드 노랑 */
--border: rgba(74, 124, 74, 0.2); /* 반투명 녹색 테두리 */
```

### 타이포그래피
```css
/* 한국어 본문 */
font-family: 'Noto Serif KR', serif;  /* 고백 텍스트 - 감성적 세리프 */
font-family: 'Noto Sans KR', sans-serif; /* UI 요소 */

/* Google Fonts import */
@import url('https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;500&family=Noto+Sans+KR:wght@300;400;500&display=swap');
```

### 배경 효과
- 배경에 얇은 세로 라인 패턴 (대나무 줄기 암시)
- 미세한 노이즈 텍스처 오버레이
- 카드에 subtle glow 효과

---

## 데이터 모델 (Firestore)

### confessions 컬렉션
```typescript
interface Confession {
  id: string;
  text: string;                    // 고백 텍스트 (최대 200자)
  imageUrl?: string;               // 선택적 이미지 (Firebase Storage)
  emotionTag?: EmotionTag;         // 감정 태그
  reactions: ReactionCount;        // 반응 카운트
  hotScore: number;                // HOT 점수
  createdAt: Timestamp;
  expiresAt: Timestamp;            // createdAt + 72시간
  reportCount: number;
  isDeleted: boolean;
}

type EmotionTag = '💔 관계' | '😈 욕망' | '😶 비밀' | '😞 후회' | '🔥 논란';

interface ReactionCount {
  empathy: number;    // 🤍 공감
  crossed: number;    // 🔥 선 넘음
  shocked: number;    // 😮 충격
  legend: number;     // 😂 레전드
}
```

### reactions 컬렉션
```typescript
interface Reaction {
  id: string;
  confessionId: string;
  composedText: string;    // 상용구 조합 결과 텍스트
  emojiType: keyof ReactionCount;
  createdAt: Timestamp;
  // 완전 익명 - 작성자 식별 없음
}
```

---

## HOT 점수 계산

```typescript
// Firebase Function (scheduled, 10분마다 실행)
function calculateHotScore(confession: Confession): number {
  const totalReactions = 
    confession.reactions.empathy +
    confession.reactions.crossed * 1.5 +  // 논란이 더 HOT
    confession.reactions.shocked * 1.2 +
    confession.reactions.legend * 2;       // 레전드가 가장 HOT
  
  const ageInHours = (Date.now() - confession.createdAt.toMillis()) / 3600000;
  const timePenalty = Math.pow(ageInHours + 2, 1.5);
  
  return totalReactions / timePenalty;
}
```

---

## 페이지 구조

```
/                   → 메인 피드 (HOT)
/new                → 최신 피드
/legend             → 레전드 피드
/write              → 고백 작성
/confession/[id]    → 고백 상세 + 반응
```

---

## 핵심 컴포넌트

### 1. ConfessionCard
고백을 카드 형태로 표시. 스와이프 제스처 지원.

```typescript
// props
interface ConfessionCardProps {
  confession: Confession;
  onSwipe?: (direction: 'left' | 'right') => void;
}
```

**UI 구성**:
- 카드 상단: 감정 태그 + 남은 시간 (예: "🌙 23시간 후 사라집니다")
- 중앙: 고백 텍스트 (Noto Serif KR, 감성적 행간)
- 이미지 있을 경우: 텍스트 아래 표시 (최대 높이 제한)
- 하단: 이모티콘 반응 4개 버튼 + 총 반응 수
- 배지: 🔥 오늘 가장 욕먹은 / 💔 가장 슬픈 / 😮 가장 충격적 / 😂 가장 웃긴

### 2. ReactionComposer (상용구 조합 시스템)
자유 텍스트 입력 없음. 단어 버튼 클릭으로 조합.

```typescript
const REACTION_WORDS = {
  subject: ['너', '이건', '진짜', '솔직히', '이 고백'],
  intensity: ['완전', '진짜', '좀', '약간', '엄청'],
  verdict: [
    '선 넘음', '레전드', '양심 어디', '이해한다', 
    '힘들었겠다', '공감됨', '미쳤다', '영화다',
    '괜찮아', '다들 그래', '아직 늦지 않았어'
  ]
};
```

UI: 단어 칩(pill) 형태로 탭하면 하단 미리보기에 조합됨. 완성 후 제출.

### 3. WriteConfession (고백 작성)
- 텍스트 영역 (최대 200자, 글자 수 카운터)
- 이미지 업로드 (선택, Firebase Storage)
- 감정 태그 선택 (선택)
- 제출 시 애니메이션: "고백이 바람에 실려 대나무 숲으로 날아갑니다..."

### 4. FeedTabs
HOT / NEW / LEGEND 탭 전환

### 5. ExpiryTimer
남은 시간 표시. 12시간 이하면 색상 변화 (긴박감)

---

## Firebase 설정

### Firestore 보안 규칙
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /confessions/{id} {
      allow read: if resource.data.isDeleted == false 
                  && resource.data.expiresAt > request.time;
      allow create: if request.resource.data.text.size() <= 200
                    && request.resource.data.text.size() > 0;
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
                      .hasOnly(['reactions', 'hotScore', 'reportCount']);
    }
    match /reactions/{id} {
      allow read, create: if true;
    }
  }
}
```

### Firebase Functions 필요 목록
1. `scheduleDeleteExpired` - 10분마다 만료된 고백 삭제 (isDeleted: true)
2. `updateHotScores` - 10분마다 HOT 점수 재계산
3. `checkReportThreshold` - reportCount >= 10 이면 자동 숨김

---

## 운영 정책 (UI에 표시)

**허용**: 관계 문제, 실수, 후회, 비밀, 익명 감정 표현

**금지** (신고 버튼 제공):
- 실명 / 특정인 언급
- 개인정보 (전화번호, 주소, 얼굴)
- 범죄 자랑
- 혐오 표현

---

## UX 애니메이션 포인트

1. **고백 작성 완료**: 텍스트가 위로 날아가며 사라지는 파티클 효과
2. **카드 진입**: fade-in + 아주 살짝 위로 올라오는 슬라이드
3. **반응 제출**: 버튼 pulse + 카운트 증가 애니메이션
4. **만료 임박 카드**: 테두리가 미세하게 깜빡임
5. **피드 로딩**: 스켈레톤 카드 (배경색 shimmer)

---

## MVP 범위 (1차)

**포함**:
- [ ] 익명 고백 작성 (텍스트 + 이미지)
- [ ] 카드형 피드 (HOT / NEW / LEGEND)
- [ ] 이모티콘 반응 4종
- [ ] 상용구 조합 반응 시스템
- [ ] 72시간 자동 삭제
- [ ] 감정 태그
- [ ] 신고 기능
- [ ] 고백 배지 (오늘 가장 ~)
- [ ] 남은 시간 표시

**제외 (v2)**:
- 밤의 고백 (시간 제한 콘텐츠)
- 감정 지도
- 주간 레전드 아카이브
- 이미지 자동 텍스트 감지

---

## 초기 데이터 시딩

런칭 시 100~200개 고백 사전 입력 필요.
`/scripts/seed.ts` 파일로 Firestore에 배치 업로드하는 스크립트 작성.

구성 비율:
- 관계/연애 30%
- 비밀/후회 30%  
- 충격 고백 20%
- 웃긴 고백 20%

샘플 데이터 20개 포함해서 스크립트 작성.

---

## 개발 우선순위

```
1단계: Firebase 세팅 + 데이터 모델
2단계: 고백 작성 페이지
3단계: 피드 + 카드 컴포넌트
4단계: 반응 시스템 (이모티콘 + 상용구 조합)
5단계: HOT 점수 + Firebase Functions
6단계: 디자인 polish + 애니메이션
7단계: 시딩 스크립트
```

---

## Claude Code에게 전달할 첫 번째 프롬프트

> 위 스펙 문서(CLAUDE_bamboo_forest_spec.md)를 기반으로 "바람 부는 대나무 숲" 익명 고백 플랫폼을 Next.js 14 + Firebase로 개발해줘.
> 
> 개발 우선순위 1단계부터 시작해서: Firebase 프로젝트 구조 세팅, TypeScript 타입 정의, Firestore 보안 규칙 파일을 먼저 만들어줘.
> 
> 디자인은 스펙의 컬러 팔레트와 타이포그래피를 정확히 따라줘. 절대 Material UI나 기본 컴포넌트 라이브러리 쓰지 말고, Tailwind CSS만 사용해줘.
