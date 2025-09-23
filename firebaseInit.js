import {firebaseConfig} from './firebaseConfig.js';
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

