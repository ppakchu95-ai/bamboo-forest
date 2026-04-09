import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  increment,
  doc,
  DocumentSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Confession, ReactionCount } from '@/types';

const CONFESSIONS_COL = 'confessions';
const PAGE_SIZE = 10;

function docToConfession(docSnap: DocumentSnapshot): Confession {
  const data = docSnap.data()!;
  return {
    id: docSnap.id,
    text: data.text,
    imageUrl: data.imageUrl,
    emotionTag: data.emotionTag,
    reactions: data.reactions,
    hotScore: data.hotScore,
    createdAt: data.createdAt,
    expiresAt: data.expiresAt,
    reportCount: data.reportCount,
    isDeleted: data.isDeleted,
  };
}

export async function getHotFeed(): Promise<{ confessions: Confession[]; lastDoc: DocumentSnapshot | null }> {
  const q = query(
    collection(db, CONFESSIONS_COL),
    where('isDeleted', '==', false),
    limit(100)
  );
  const snap = await getDocs(q);
  const now = Date.now();
  const confessions = snap.docs
    .map(docToConfession)
    .filter((c) => c.expiresAt.toMillis() > now)
    .sort((a, b) => b.hotScore - a.hotScore);
  return { confessions, lastDoc: null };
}

export async function getNewFeed(): Promise<{ confessions: Confession[]; lastDoc: DocumentSnapshot | null }> {
  const q = query(
    collection(db, CONFESSIONS_COL),
    where('isDeleted', '==', false),
    limit(100)
  );
  const snap = await getDocs(q);
  const now = Date.now();
  const confessions = snap.docs
    .map(docToConfession)
    .filter((c) => c.expiresAt.toMillis() > now)
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  return { confessions, lastDoc: null };
}

export async function getLegendFeed(): Promise<Confession[]> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const q = query(
    collection(db, CONFESSIONS_COL),
    where('isDeleted', '==', false),
    limit(100)
  );
  const snap = await getDocs(q);
  const now = Date.now();
  const todayMs = todayStart.getTime();
  const confessions = snap.docs
    .map(docToConfession)
    .filter((c) => c.expiresAt.toMillis() > now && c.createdAt.toMillis() >= todayMs);
  return confessions.sort((a, b) => b.reactions.legend - a.reactions.legend);
}

export async function getConfessionById(id: string): Promise<Confession | null> {
  const docRef = doc(db, CONFESSIONS_COL, id);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return null;
  const confession = docToConfession(docSnap);
  if (confession.isDeleted) return null;
  return confession;
}

export async function createConfession(data: {
  text: string;
  imageUrl?: string;
  emotionTag?: Confession['emotionTag'];
}): Promise<string> {
  const now = Timestamp.now();
  const expiresAt = Timestamp.fromMillis(now.toMillis() + 72 * 60 * 60 * 1000);

  const docRef = await addDoc(collection(db, CONFESSIONS_COL), {
    text: data.text,
    imageUrl: data.imageUrl || null,
    emotionTag: data.emotionTag || null,
    reactions: { empathy: 0, crossed: 0, shocked: 0, legend: 0 },
    hotScore: 0,
    createdAt: now,
    expiresAt,
    reportCount: 0,
    isDeleted: false,
  });

  return docRef.id;
}

export async function addReaction(confessionId: string, type: keyof ReactionCount): Promise<void> {
  const docRef = doc(db, CONFESSIONS_COL, confessionId);
  await updateDoc(docRef, {
    [`reactions.${type}`]: increment(1),
  });
}

export async function addComposedReaction(
  confessionId: string,
  composedText: string,
  emojiType: keyof ReactionCount
): Promise<void> {
  await addDoc(collection(db, 'reactions'), {
    confessionId,
    composedText,
    emojiType,
    createdAt: Timestamp.now(),
  });
  await addReaction(confessionId, emojiType);
}

export async function reportConfession(confessionId: string): Promise<void> {
  const docRef = doc(db, CONFESSIONS_COL, confessionId);
  await updateDoc(docRef, {
    reportCount: increment(1),
  });
}

export async function getRecentReactions(confessionId: string): Promise<import('@/types').Reaction[]> {
  const q = query(
    collection(db, 'reactions'),
    where('confessionId', '==', confessionId),
    orderBy('createdAt', 'desc'),
    limit(5)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    confessionId: d.data().confessionId,
    composedText: d.data().composedText,
    emojiType: d.data().emojiType,
    createdAt: d.data().createdAt,
  }));
}
