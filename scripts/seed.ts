import 'dotenv/config';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

type EmotionTag = '💔 관계' | '😈 욕망' | '😶 비밀' | '😞 후회' | '🔥 논란';

interface ReactionCount {
  empathy: number;
  crossed: number;
  shocked: number;
  legend: number;
}

function calculateHotScore(reactions: ReactionCount, createdAt: Date): number {
  const weighted =
    reactions.empathy * 1 +
    reactions.crossed * 1.5 +
    reactions.shocked * 1.2 +
    reactions.legend * 2;
  const ageHours = (Date.now() - createdAt.getTime()) / 3_600_000;
  return weighted / Math.pow(ageHours + 2, 1.5);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomReactions(): ReactionCount {
  return {
    empathy: randomInt(0, 100),
    crossed: randomInt(0, 80),
    shocked: randomInt(0, 60),
    legend: randomInt(0, 50),
  };
}

function randomCreatedAt(): Date {
  const hoursAgo = Math.random() * 48;
  return new Date(Date.now() - hoursAgo * 3_600_000);
}

const SAMPLE_CONFESSIONS: { text: string; emotionTag: EmotionTag }[] = [
  // 관계/연애 6개
  { text: '친구 애인을 좋아하게 됐다. 미안한데 계속 생각난다. 어떻게 해야 할지 모르겠다.', emotionTag: '💔 관계' },
  { text: '3년 사귄 여자친구가 있는데 요즘 회사 동기한테 마음이 간다. 나 나쁜 놈인 거 안다.', emotionTag: '💔 관계' },
  { text: '헤어진 전 여자친구가 결혼한다는 소식 들었다. 축하한다고 했는데 집에 와서 울었다.', emotionTag: '💔 관계' },
  { text: '소개팅에서 만난 사람이 너무 좋은데 나는 아직 전 애인을 못 잊었다. 이러면 안 되는데.', emotionTag: '💔 관계' },
  { text: '남자친구 핸드폰을 봤다. 전 여자친구랑 아직 연락하고 있었다. 모른 척하고 있다.', emotionTag: '💔 관계' },
  { text: '짝사랑 5년째. 고백하면 우정이 끝날까봐 말 못 하고 있다. 이게 사랑인지 집착인지 모르겠다.', emotionTag: '💔 관계' },

  // 비밀/후회 6개
  { text: '회사에서 실수해서 큰 손해가 났는데 아무도 모른다. 매일 불안하다.', emotionTag: '😶 비밀' },
  { text: '부모님한테 취업했다고 거짓말하고 있다. 매일 카페에서 시간 보내고 있다.', emotionTag: '😞 후회' },
  { text: '친구 돈을 빌려놓고 1년째 안 갚고 있다. 연락 오면 무시한다.', emotionTag: '😞 후회' },
  { text: '대학교 때 커닝해서 A+ 받은 과목이 있다. 졸업한 지 5년인데 아직도 찝찝하다.', emotionTag: '😶 비밀' },
  { text: '이직하려고 몰래 면접 보고 다니는데 팀장님이 요즘 왜 그러냐고 물어본다. 죄책감 든다.', emotionTag: '😶 비밀' },
  { text: '엄마한테 마지막으로 사랑한다고 말한 게 언젠지 기억이 안 난다. 후회된다.', emotionTag: '😞 후회' },

  // 충격 고백 4개
  { text: '어제 길에서 우연히 10년 전 은사님을 봤는데 노숙인이 되어 계셨다. 아무것도 못 했다.', emotionTag: '😶 비밀' },
  { text: '회사 화장실에서 대표가 우는 걸 봤다. 우리 회사 곧 망하는 거 아닌가 싶다.', emotionTag: '🔥 논란' },
  { text: '친구가 자기 결혼식에서 축가 불러달라고 했는데, 그 신랑이 나한테 고백한 적 있다.', emotionTag: '🔥 논란' },
  { text: '아버지 핸드폰에서 모르는 여자와의 카톡을 봤다. 엄마한테 말해야 하나.', emotionTag: '🔥 논란' },

  // 웃긴 고백 4개
  { text: '화상회의 중에 카메라 끈 줄 알고 코 팠는데 켜져 있었다. 승진 물 건너갔다.', emotionTag: '😈 욕망' },
  { text: '소개팅에서 긴장해서 "안녕하세요" 대신 "감사합니다"라고 했다. 2시간 동안 어색했다.', emotionTag: '😈 욕망' },
  { text: '배달 리뷰에 "맛있어요" 쓰려다가 여자친구한테 보내는 "사랑해" 를 써버렸다. 사장님이 답글 달았다.', emotionTag: '😈 욕망' },
  { text: '엘리베이터에서 혼자인 줄 알고 방귀 뀌었는데 뒤에 사람이 있었다. 같은 층에서 내렸다.', emotionTag: '😈 욕망' },
];

async function seed() {
  console.log('🌱 시딩 시작...');

  for (const sample of SAMPLE_CONFESSIONS) {
    const createdAt = randomCreatedAt();
    const reactions = randomReactions();
    const hotScore = calculateHotScore(reactions, createdAt);
    const createdTimestamp = Timestamp.fromDate(createdAt);
    const expiresAt = Timestamp.fromMillis(createdTimestamp.toMillis() + 72 * 60 * 60 * 1000);

    await addDoc(collection(db, 'confessions'), {
      text: sample.text,
      imageUrl: null,
      emotionTag: sample.emotionTag,
      reactions,
      hotScore,
      createdAt: createdTimestamp,
      expiresAt,
      reportCount: 0,
      isDeleted: false,
    });

    console.log(`  ✅ "${sample.text.substring(0, 30)}..."`);
  }

  console.log(`\n🎋 ${SAMPLE_CONFESSIONS.length}개 고백 시딩 완료!`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('시딩 실패:', err);
  process.exit(1);
});
