import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, set } from "firebase/database";

const firebaseConfig = {
  apiKey:            "AIzaSyAWEAcuWjyN68b1QaMeuMyL00VNP8ElsRc",
  authDomain:        "thesis-management-bc6ff.firebaseapp.com",
  databaseURL:       "https://thesis-management-bc6ff-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId:         "thesis-management-bc6ff",
  storageBucket:     "thesis-management-bc6ff.firebasestorage.app",
  messagingSenderId: "907730681351",
  appId:             "1:907730681351:web:c9530917bae7e7646ab4a2",
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getDatabase(app);

// ✏️ Change these before running
const ADMIN_EMAIL    = "admin1@diu.edu.bd";
const ADMIN_PASSWORD = "admin1234";
const ADMIN_NAME     = "DIU Admin 01";

async function createAdmin() {
  try {
    console.log("Creating admin account...");
    const cred = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
    const uid  = cred.user.uid;

    const adminData = {
      uid,
      role:      "admin",
      name:      ADMIN_NAME,
      email:     ADMIN_EMAIL,
      createdAt: Date.now(),
    };

    // Write to BOTH users/ and admins/
    await set(ref(db, `users/${uid}`),  adminData);
    await set(ref(db, `admins/${uid}`), adminData);

    console.log("✅ Admin created successfully!");
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log(`   UID:      ${uid}`);
    console.log(`   Stored at: users/${uid} ✅`);
    console.log(`   Stored at: admins/${uid} ✅`);
    process.exit(0);
  } catch (err) {
    if (err.code === "auth/email-already-in-use") {
      console.log("⚠️  This email is already registered.");
      console.log("    Delete it from Firebase Auth console first, then re-run.");
    } else {
      console.error("❌ Error:", err.message);
    }
    process.exit(1);
  }
}

createAdmin();