// Import the functions you need from the SDKs you need
import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 
const firebaseConfig = {
  apiKey: "AIzaSyDfQVrnyTAoAxp-QxOMdWL1zq8sM25M9Qk",
  authDomain: "prepnova-9d3d7.firebaseapp.com",
  projectId: "prepnova-9d3d7",
  storageBucket: "prepnova-9d3d7.firebasestorage.app",
  messagingSenderId: "903901326974",
  appId: "1:903901326974:web:5234267cae63036d9ef22f",
  measurementId: "G-ZEFLG946KV"
};

// Initialize Firebase
const app = !getApps.length?initializeApp(firebaseConfig):getApp();
export const auth = getAuth(app);
export const db=getFirestore(app);