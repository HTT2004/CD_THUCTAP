// src/firebase.js
import { initializeApp } from "firebase/app";
// import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyBWIvtbBJPoLM_zIMGC8li2pv1AwykKFdc",
    authDomain: "chatweb-d9366.firebaseapp.com",
    databaseURL: "https://chatweb-d9366-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "chatweb-d9366",
    storageBucket: "chatweb-d9366.firebasestorage.app",
    messagingSenderId: "748701785710",
    appId: "1:748701785710:web:a611c5934b2b7f6f53d07f",
    measurementId: "G-N3X13ZT02K"
  };

const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);
const db = getDatabase(app);
export { db };
