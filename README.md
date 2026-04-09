# 🎋 바람 부는 대나무 숲

> 말하지 못한 이야기를 바람에 흘려보내세요

익명 고백 플랫폼. 72시간 후 자동 삭제되는 익명 고백을 올리고, 상용구 조합 반응으로 소통합니다.

## 기술 스택

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Backend/DB**: Firebase (Firestore + Storage + Functions)
- **Styling**: Tailwind CSS
- **Animation**: framer-motion
- **Deploy**: Vercel

## 로컬 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local.example`을 `.env.local`로 복사하고 Firebase 프로젝트 정보를 입력하세요.

```bash
cp .env.local.example .env.local
```

### 3. 개발 서버 실행

```bash
npm run dev
```

http://localhost:3000 에서 확인할 수 있습니다.

### 4. 시딩 (선택)

Firebase 프로젝트에 샘플 데이터를 추가합니다.

```bash
npx ts-node scripts/seed.ts
```

### 5. Firebase Functions 배포 (선택)

```bash
cd functions
npm install
npm run deploy
```

## 프로젝트 구조

```
/app                    페이지 (App Router)
/components             UI 컴포넌트
/lib                    Firebase 초기화, CRUD 함수
/types                  TypeScript 타입 정의
/functions              Firebase Cloud Functions
/scripts                시딩 스크립트
```
