import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { AUTH, DB } from '@/config/firebaseConfig';
import { useUserStore } from '@/store/userStore';

export function useAuth() {
  const { setInitialUser, setUserProfile, clearUser, isLoggedIn, uid } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(AUTH, async (user) => {
      if (user) {
        // --- Optimizare: Rulează doar dacă UID-ul s-a schimbat ---
        if (isLoggedIn && user.uid === uid) {
          return;
        }

        const userDocRef = doc(DB, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          // Inițializăm datele de bază
          setInitialUser(user.uid, user.displayName, user.email, user.photoURL);
          // Setăm restul profilului
          setUserProfile(userData);
        } else {
          // Cazul în care userul există în Auth dar nu și în Firestore
          // Poate ar trebui o logică de re-creare a documentului sau delogare forțată
          console.warn(`User document not found for UID: ${user.uid}`);
          clearUser();
        }
      } else {
        // Dacă nu există user, ne asigurăm că starea e curată
        clearUser();
      }
    });

    // Curăță listener-ul la unmount
    return () => unsubscribe();
  }, [setInitialUser, setUserProfile, clearUser, isLoggedIn, uid]);
}
