import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD5tFb7BO60cAufc33XZOmdXeYtVgpZvmk",
  authDomain: "try55-268c9.firebaseapp.com",
  databaseURL: "https://try55-268c9-default-rtdb.firebaseio.com",
  projectId: "try55-268c9",
  storageBucket: "try55-268c9.firebasestorage.app",
  messagingSenderId: "91972534635",
  appId: "1:91972534635:web:3ed4921462d82c43c0cc2e",
  measurementId: "G-XSSJ8PB04M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Analytics (optional for mobile app)
// export const analytics = getAnalytics(app);

export default app;