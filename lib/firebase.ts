import { initializeApp, getApp, getApps } from 'firebase/app';
// @ts-ignore
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBy7uWjeva6lx009PeobtvZMApS_kAlZN4",
  authDomain: "aesclo1.firebaseapp.com",
  projectId: "aesclo1",
  storageBucket: "aesclo1.appspot.com",
  messagingSenderId: "712536631728",
  appId: "1:712536631728:web:d92001ba28d034f6638e75"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth with persistence, ensuring we only initialize once
let authInstance;
if (getApps().length > 0) {
  try {
    authInstance = getAuth(app);
  } catch (e) {
    authInstance = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  }
} else {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

export const auth = authInstance;

// Initialize Firestore
export const db = getFirestore(app);

export default app;
