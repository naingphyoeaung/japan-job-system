import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import {
  initializeAppCheck,
  ReCaptchaEnterpriseProvider,
} from "firebase/app-check";

const firebaseConfig = {
  apiKey: "AIzaSyCbBSTNdsT8m3rhW3B9quizgaY-MHCNiAQ",
  authDomain: "japan-job-system.firebaseapp.com",
  projectId: "japan-job-system",
  storageBucket: "japan-job-system.firebasestorage.app",
  messagingSenderId: "1083875232506",
  appId: "1:1083875232506:web:5fdffc45fc2dbf1c981743",
  measurementId: "G-QKM5HQHMLW",
};

const app = initializeApp(firebaseConfig);

export const appCheck = initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider(
    import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY
  ),
  isTokenAutoRefreshEnabled: true,
});

export const db = getFirestore(app);
export const auth = getAuth(app);
