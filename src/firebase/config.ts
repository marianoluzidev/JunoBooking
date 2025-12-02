// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBwlE0iQ886copczD3N4P1ofX4xmEbMs70",
    authDomain: "junobooking-27424.firebaseapp.com",
    projectId: "junobooking-27424",
    storageBucket: "junobooking-27424.firebasestorage.app",
    messagingSenderId: "731678632084",
    appId: "1:731678632084:web:f1b115e130b5d1178f6c81",
    measurementId: "G-Y7KLKKJEP7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;