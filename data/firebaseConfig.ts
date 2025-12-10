// firebaseConfig.ts
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// later, if you need auth:
// import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBcCgEg9N-dmfdckxxAE1ytm5RpXKRvWvk",
  authDomain: "forms-fa254.firebaseapp.com",
  projectId: "forms-fa254",
  storageBucket: "forms-fa254.firebasestorage.app",
  messagingSenderId: "571828275550",
  appId: "1:571828275550:web:92ec7ad061627325cda7cf",
  measurementId: "G-SEH89BNMCJ", // fine to leave here, just unused
};

const app = initializeApp(firebaseConfig);

// Use this in the rest of your app (works on Android, iOS, web)
export const db = getFirestore(app);
export const auth = getAuth(app);

