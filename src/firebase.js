import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBBhcAc-8PDQXfSny4M5zXZXaAOeZYdgdc",
  authDomain: "voltqfinal.firebaseapp.com",
  projectId: "voltqfinal",
  storageBucket: "voltqfinal.firebasestorage.app",
  messagingSenderId: "984013513995",
  appId: "1:984013513995:web:a2489257d377bc00b4ee0e",
  measurementId: "G-PZT4SR9LG1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, analytics, db };
