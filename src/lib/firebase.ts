// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: 'studio-5150259420-e5dc0',
  appId: '1:407798963173:web:660d0f1c1ae1c50d9d6d0c',
  apiKey: 'AIzaSyCIfsLezL1Oa1kdUIZRY5Y1yN770iOcwKo',
  authDomain: 'studio-5150259420-e5dc0.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '407798963173',
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };
