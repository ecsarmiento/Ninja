const firebaseConfig = {
  apiKey: "AIzaSyB10IHvuv0ojH6t006NA6DJ9-goHJkm4M",
  authDomain: "ninja-game-leaderboard.firebaseapp.com",
  databaseURL: "https://ninja-game-leaderboard-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "ninja-game-leaderboard",
  storageBucket: "ninja-game-leaderboard.firebasestorage.app",
  messagingSenderId: "402022462660",
  appId: "1:402022462660:web:8a40625b9e0f21d5b60591"
};

const app = firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const scoresRef = db.ref('ninja_scores');
