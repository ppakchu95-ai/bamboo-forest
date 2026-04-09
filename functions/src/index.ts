import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// 1. scheduleCleanup — 매 10분 실행: 만료된 고백을 isDeleted: true로 업데이트
export const scheduleCleanup = functions.pubsub
  .schedule('every 10 minutes')
  .onRun(async () => {
    const now = admin.firestore.Timestamp.now();
    const expired = await db
      .collection('confessions')
      .where('isDeleted', '==', false)
      .where('expiresAt', '<', now)
      .get();

    const batch = db.batch();
    expired.docs.forEach((doc) => {
      batch.update(doc.ref, { isDeleted: true });
    });
    await batch.commit();

    console.log(`Cleaned up ${expired.size} expired confessions`);
  });

// 2. scheduleHotScore — 매 10분 실행: hotScore 재계산
export const scheduleHotScore = functions.pubsub
  .schedule('every 10 minutes')
  .onRun(async () => {
    const active = await db
      .collection('confessions')
      .where('isDeleted', '==', false)
      .get();

    const batch = db.batch();
    active.docs.forEach((doc) => {
      const data = doc.data();
      const reactions = data.reactions || { empathy: 0, crossed: 0, shocked: 0, legend: 0 };
      const createdAt = data.createdAt.toDate();

      const weighted =
        reactions.empathy * 1 +
        reactions.crossed * 1.5 +
        reactions.shocked * 1.2 +
        reactions.legend * 2;

      const ageHours = (Date.now() - createdAt.getTime()) / 3_600_000;
      const hotScore = weighted / Math.pow(ageHours + 2, 1.5);

      batch.update(doc.ref, { hotScore });
    });
    await batch.commit();

    console.log(`Updated hotScore for ${active.size} confessions`);
  });

// 3. onReportThreshold — Firestore trigger: reportCount >= 10이면 자동 삭제
export const onReportThreshold = functions.firestore
  .document('confessions/{id}')
  .onUpdate(async (change) => {
    const data = change.after.data();
    if (data.reportCount >= 10 && !data.isDeleted) {
      await change.after.ref.update({ isDeleted: true });
      console.log(`Confession ${change.after.id} hidden due to reports`);
    }
  });
