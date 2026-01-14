// Firebase Initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

import { 
    getFirestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    getDocs,
    onSnapshot,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAR-b8QQO8FS5D2aMoJwXo8xL70tF_JKu8",
  authDomain: "blog-hackathon-598c0.firebaseapp.com",
  projectId: "blog-hackathon-598c0",
  storageBucket: "blog-hackathon-598c0.firebasestorage.app",
  messagingSenderId: "578304496382",
  appId: "1:578304496382:web:bfdfe66fcfaf48d8adcbaf"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Exports
export {
    auth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    db,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    getDocs,
    onSnapshot,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp
};
