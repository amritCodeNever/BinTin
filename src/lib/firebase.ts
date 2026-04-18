import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// TODO: Replace these with your actual Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBfayAl0HkV5HMw7OqrjBt990CfQPeih5Q",
  authDomain: "bintin-app-6e240.firebaseapp.com",
  projectId: "bintin-app-6e240",
  storageBucket: "bintin-app-6e240.firebasestorage.app",
  messagingSenderId: "781697163469",
  appId: "1:781697163469:web:b840817748e6cc1d508984"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { db, auth, storage };
