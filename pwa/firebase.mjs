import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js';
import { doc, getFirestore, connectFirestoreEmulator } from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';

export function connectQueue(config = {}) {
  const demo = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  const app = initializeApp({ ...config, projectId: demo ? 'demo-pakchaeyoung' : 'pakchaeyoung-queue' });
  const db = getFirestore(app);
  if (demo) connectFirestoreEmulator(db, '127.0.0.1', 8080);
  return { app, queue: doc(db, 'shopQueuePublic', 'main') };
}

