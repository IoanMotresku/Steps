import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// @ts-ignore
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Configurația ta Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCdhfCz72kzIOCPW4bYx96q5E13qLTFLtY",
  authDomain: "stepcounter-27050.firebaseapp.com",
  projectId: "stepcounter-27050",
  storageBucket: "stepcounter-27050.firebasestorage.app",
  messagingSenderId: "445548453091",
  appId: "1:445548453091:web:f7eb03cef9bb16a641b9d6",
  measurementId: "G-6K781Q06Q2"
};

// 1. Inițializează aplicația
const app = initializeApp(firebaseConfig);

// 2. Inițializează Auth
// Folosim getAuth standard. Prezența importului ReactNativeAsyncStorage de mai sus
// ajută Firebase să detecteze mediul React Native.
// const auth = getAuth(app);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// 3. Inițializează baza de date
const DB = getFirestore(app);

// Exporturi
export { auth as AUTH, DB };
export default app;