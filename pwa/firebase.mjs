import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js';
import { doc, getFirestore } from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';

export function connectQueue(config = {}) {
  const app = initializeApp({ projectId: 'pakchaeyoung-queue', ...config });
  return { app, queue: doc(getFirestore(app), 'shopQueue', 'main') };
}
