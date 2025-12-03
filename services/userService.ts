import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { DB } from '@/config/firebaseConfig'; // Importăm instanța Firestore

const USERS_COLLECTION = 'users';

/**
 * Creează un profil nou pentru un utilizator în Firestore.
 * Se apelează de obicei la înregistrare sau la primul login cu un provider (ex: Google).
 * @param uid - ID-ul de autentificare al utilizatorului.
 * @param userData - Datele inițiale (email, username, etc.).
 */
export const createUserProfile = async (uid: string, userData: { email: string; username: string; profileImageUrl?: string | null }) => {
  try {
    const userRef = doc(DB, USERS_COLLECTION, uid);
    await setDoc(userRef, {
      ...userData,
      uid,
      createdAt: serverTimestamp(),
      dailyStepGoal: 10000, // Obiectiv implicit
      height: null, // Înălțime în cm
      weight: null, // Greutate în kg
      stepHistory: {}, // Istoricul va fi o mapă, ex: { '2025-11-10': 5000 }
    });
  } catch (error) {
    console.error("Error creating user profile:", error);
    throw new Error("Could not create user profile.");
  }
};

/**
 * Preia profilul unui utilizator din Firestore.
 * @param uid - ID-ul de autentificare al utilizatorului.
 * @returns {Promise<object|null>} - Profilul utilizatorului sau null dacă nu există.
 */
export const getUserProfile = async (uid: string) => {
  try {
    const userRef = doc(DB, USERS_COLLECTION, uid);
    const docSnap = await getDoc(userRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      console.log("No such user profile!");
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw new Error("Could not get user profile.");
  }
};

/**
 * Actualizează câmpuri din profilul unui utilizator.
 * Folosit pentru a schimba obiectivul de pași, numele, etc.
 * @param uid - ID-ul de autentificare al utilizatorului.
 * @param data - Un obiect cu câmpurile de actualizat.
 */
export const updateUserProfile = async (uid: string, data: object) => {
  try {
    const userRef = doc(DB, USERS_COLLECTION, uid);
    await updateDoc(userRef, data);
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw new Error("Could not update user profile.");
  }
};

/**
 * Actualizează numărul de pași pentru o anumită zi în istoric.
 * Folosește notația cu puncte pentru a actualiza un câmp într-o mapă.
 * @param uid - ID-ul de autentificare al utilizatorului.
 * @param dateString - Data în format 'YYYY-MM-DD'.
 * @param steps - Numărul de pași.
 */
export const updateUserStepHistory = async (uid: string, dateString: string, steps: number) => {
  try {
    const userRef = doc(DB, USERS_COLLECTION, uid);
    // Folosim notația cu puncte pentru a actualiza un câmp într-o mapă (nested field)
    // ex: stepHistory.2025-11-10
    const fieldName = `stepHistory.${dateString}`;
    await updateDoc(userRef, {
      [fieldName]: steps,
    });
  } catch (error) {
    console.error("Error updating step history:", error);
    // Nu aruncăm eroare pentru a nu bloca UI-ul dacă scrierea eșuează
  }
};

/**
 * Preia numărul de pași pentru ziua curentă direct de pe server.
 * @param uid - ID-ul de autentificare al utilizatorului.
 * @returns {Promise<number>} - Numărul de pași de pe server sau 0.
 */
export const getTodayStepCountFromServer = async (uid: string): Promise<number> => {
  try {
    const userProfile = await getUserProfile(uid);
    if (userProfile && userProfile.stepHistory) {
      const todayStr = new Date().toISOString().split('T')[0];
      return userProfile.stepHistory[todayStr] || 0;
    }
    return 0;
  } catch (error) {
    console.error("Error getting today's steps from server:", error);
    return 0; // Returnează 0 în caz de eroare pentru a nu bloca fluxul
  }
};
