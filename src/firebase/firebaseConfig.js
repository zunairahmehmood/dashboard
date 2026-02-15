import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDXLsljhIQ8oBABNUcgN-0o0NprGFZfnuc",
  authDomain: "femhack-02-373de.firebaseapp.com",
  projectId: "femhack-02-373de",
  storageBucket: "femhack-02-373de.firebasestorage.app",
  messagingSenderId: "128105694921",
  appId: "1:128105694921:web:74e8a1807c1bf8a6cc6f18",
  measurementId: "G-XXNZ127VW9"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
