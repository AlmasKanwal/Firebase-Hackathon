import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAR-b8QQO8FS5D2aMoJwXo8xL70tF_JKu8",
  authDomain: "blog-hackathon-598c0.firebaseapp.com",
  projectId: "blog-hackathon-598c0",
  storageBucket: "blog-hackathon-598c0.firebasestorage.app",
  messagingSenderId: "578304496382",
  appId: "1:578304496382:web:bfdfe66fcfaf48d8adcbaf"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
}













