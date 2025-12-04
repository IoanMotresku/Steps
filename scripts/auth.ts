import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { AUTH, DB } from '@/config/firebaseConfig'; // Folosind alias-ul @
import { useUserStore } from '@/store/userStore'; // Folosind alias-ul @

/**
 * Răspunsul așteptat de la funcția de login,
 * conținând datele necesare pentru store-ul Zustand.
 */
export interface LoginResponse {
  userID: string;
  username: string;
  email: string | null;
  profileImageUrl: string | null;
  dailyStepGoal: number;
  stepHistory: object; // Adăugăm istoricul
  height: number | null;
  weight: number | null;
}

/**
 * Înregistrează un utilizator nou în Firebase Auth
 * și creează un document de utilizator în Firestore.
 */
export async function register(
  username: string,
  email: string,
  password: string
): Promise<void> {
  try {
    // 1. Creează utilizatorul în Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(
      AUTH,
      email,
      password
    );
    const user = userCredential.user;

    // 2. Actualizează profilul din Auth (opțional, dar util)
    await updateProfile(user, {
      displayName: username,
    });

    // 3. Creează documentul în Firestore
    const userDocRef = doc(DB, 'users', user.uid);
    const userData = {
      uid: user.uid,
      username: username,
      email: email,
      createdAt: serverTimestamp(),
      dailyStepGoal: 10000, // Obiectivul implicit
      profileImageUrl: null, // Poți adăuga un URL de imagine implicit
      stepHistory: {}, // Inițializăm istoricul ca o mapă goală
    };

    // Folosește setDoc pentru a crea documentul
    await setDoc(userDocRef, userData);

  } catch (error: any) {
    // Gestionează erorile Firebase (de ex., email deja folosit)
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('This email address is already registered.');
    }
    throw new Error(error.message || 'Registration failed.');
  }
}

/**
 * Autentifică un utilizator folosind email și parolă.
 * Returnează datele de profil combinate din Auth și Firestore.
 */
export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  try {
    // 1. Autentifică în Firebase Auth
    const userCredential = await signInWithEmailAndPassword(
      AUTH,
      email,
      password
    );
    const user = userCredential.user;

    // 2. Preia documentul de profil din Firestore
    const userDocRef = doc(DB, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      throw new Error('User profile data not found.');
    }

    const userData = userDoc.data();

    // 3. Returnează datele de care are nevoie componenta de sign-in
    return {
      userID: user.uid,
      username: userData.username,
      email: user.email,
      profileImageUrl: userData.profileImageUrl,
      dailyStepGoal: userData.dailyStepGoal || 10000, // Fallback
      stepHistory: userData.stepHistory || {}, // Returnăm și istoricul
      height: userData.height || null,
      weight: userData.weight || null,
    };

  } catch (error: any) {
    // Gestionează erorile de autentificare
    if (
      error.code === 'auth/user-not-found' ||
      error.code === 'auth/wrong-password' ||
      error.code === 'auth/invalid-credential'
    ) {
      throw new Error('Invalid email or password.');
    }
    throw new Error(error.message || 'Login failed.');
  }
}

/**
 * Deloghează utilizatorul curent.
 */
export async function logout(): Promise<void> {
  try {
    // 1. Deloghează din Firebase
    await signOut(AUTH);

    // 2. Curăță store-ul Zustand
    // (Folosim getState() pentru a apela o acțiune în afara unui component React)
    useUserStore.getState().clearUser();

  } catch (error: any) {
    console.error('Error during logout:', error);
    throw new Error(error.message || 'Logout failed.');
  }
}