// Firebase configuration
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

// Firebase config - using demo project for development
// To use your own Firebase project:
// 1. Go to https://console.firebase.google.com/
// 2. Create a new project
// 3. Enable Authentication (Email/Password)
// 4. Copy your config here
const firebaseConfig = {
  apiKey: "AIzaSyDemoKeyForDevelopment",
  authDomain: "ionic-todo-demo.firebaseapp.com",
  projectId: "ionic-todo-demo",
  storageBucket: "ionic-todo-demo.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456789"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// For development - use emulators for testing
if (process.env.NODE_ENV === 'development') {
  try {
    // Connect to Firebase Auth emulator
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    // Connect to Firestore emulator
    connectFirestoreEmulator(db, 'localhost', 8080);
    console.log('Connected to Firebase emulators');
  } catch (error) {
    // Emulators not available, continue with production
    console.log('Firebase emulators not available, using production Firebase');
  }
}

export default app;
