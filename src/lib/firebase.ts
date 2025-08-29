
import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  projectId: "yatra-suraksha-dgeiq",
  appId: "1:22345938934:web:e338478982cb2da32ff9d7",
  storageBucket: "yatra-suraksha-dgeiq.firebasestorage.app",
  apiKey: "AIzaSyB9mw4wHo-RPGAq5CHdMUvLzI8cClyBSbk",
  authDomain: "yatra-suraksha-dgeiq.firebaseapp.com",
  messagingSenderId: "22345938934",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { app, db, auth };
