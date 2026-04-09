import 'dotenv/config';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

const db = getFirestore(app);

async function test() {
  console.log('=== Test 1: Simple query (no orderBy) ===');
  try {
    const q1 = query(collection(db, 'confessions'), where('isDeleted', '==', false), limit(5));
    const snap1 = await getDocs(q1);
    console.log(`Found ${snap1.size} docs`);
    snap1.docs.forEach(d => console.log(`  ${d.id}: ${d.data().text?.substring(0, 40)}`));
  } catch (err: any) {
    console.error('Test 1 error:', err.message);
  }

  console.log('\n=== Test 2: With orderBy hotScore ===');
  try {
    const q2 = query(collection(db, 'confessions'), where('isDeleted', '==', false), orderBy('hotScore', 'desc'), limit(5));
    const snap2 = await getDocs(q2);
    console.log(`Found ${snap2.size} docs`);
    snap2.docs.forEach(d => console.log(`  ${d.id}: ${d.data().text?.substring(0, 40)}`));
  } catch (err: any) {
    console.error('Test 2 error:', err.message);
  }

  process.exit(0);
}

test();
