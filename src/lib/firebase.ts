import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAWEAcuWjyN68b1QaMeuMyL00VNP8ElsRc",
  authDomain: "thesis-management-bc6ff.firebaseapp.com",
  databaseURL: "https://thesis-management-bc6ff-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "thesis-management-bc6ff",
  storageBucket: "thesis-management-bc6ff.firebasestorage.app",
  messagingSenderId: "907730681351",
  appId: "1:907730681351:web:c9530917bae7e7646ab4a2"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db   = getDatabase(app);