import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBcJTEzMDwrgx_YiymJ-V5fiz8h2hsOInA",
  authDomain: "martin-peluqueria.firebaseapp.com",
  projectId: "martin-peluqueria",
  storageBucket: "martin-peluqueria.firebasestorage.app",
  messagingSenderId: "425515472494",
  appId: "1:425515472494:web:cb5337045e3cff9969b87f",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);