// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB1OIHvuv0ojH6t0O6NA6DJ9-goHUJkm4M",
  authDomain: "ninja-game-leaderboard.firebaseapp.com",
  databaseURL: "https://ninja-game-leaderboard-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ninja-game-leaderboard",
  storageBucket: "ninja-game-leaderboard.firebasestorage.app",
  messagingSenderId: "402022462660",
  appId: "1:402022462660:web:8a40625b9e0f21d5b60591"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
