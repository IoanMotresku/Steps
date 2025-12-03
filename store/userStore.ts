import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { updateUserProfile, updateUserStepHistory } from '@/services/userService';

// Tip pentru o singură intrare în istoric
export interface StepHistoryEntry {
  date: string; // Format: 'YYYY-MM-DD'
  steps: number;
}

interface UserState {
  isLoggedIn: boolean;
  uid: string | null;
  username: string | null;
  email: string | null;
  dailyStepGoal: number;
  profileImageUrl: string | null;
  stepHistory: StepHistoryEntry[];
  height: number | null; // Înălțimea în cm
  weight: number | null; // Greutatea în kg
  
}

interface UserActions {
  setInitialUser: (uid: string, username: string | null, email: string | null, profileImageUrl: string | null) => void;
  setUserProfile: (profile: any) => void;
  setDailyStepGoal: (goal: number) => void;
  setBodyMetrics: (metrics: { height?: number; weight?: number }) => void; // <-- ACȚIUNE NOUĂ
  updateTodaySteps: (steps: number) => void;
  clearUser: () => void;
  
}

const initialState: UserState = {
  isLoggedIn: false,
  uid: null,
  username: null,
  email: null,
  dailyStepGoal: 10000,
  profileImageUrl: null,
  stepHistory: [],
  height: null, // <-- VALOARE INIȚIALĂ
  weight: null, // <-- VALOARE INIȚIALĂ
  
};

export const useUserStore = create<UserState & UserActions>()(
  persist(
    (set, get) => {
      // --- Variabile pentru logica de Throttling (nu sunt parte din starea persistată) ---
      let lastCloudSavedSteps = 0;
      let isSaveOnCooldown = false;
      // --------------------------------------------------------------------

      return {
        ...initialState,

        setInitialUser: (uid, username, email, profileImageUrl) =>
          set({
            isLoggedIn: true,
            uid,
            username,
            email,
            profileImageUrl,
          }),
        
        setUserProfile: (profile) => {
          const historyArray = profile.stepHistory 
            ? Object.entries(profile.stepHistory).map(([date, steps]) => ({ date, steps: steps as number }))
            : [];

          // La încărcarea profilului, inițializăm și starea pentru throttling
          const todayStr = new Date().toISOString().split('T')[0];
          const todayEntry = historyArray.find(e => e.date === todayStr);
          lastCloudSavedSteps = todayEntry ? todayEntry.steps : 0;

          set({
            dailyStepGoal: profile.dailyStepGoal || 10000,
            stepHistory: historyArray,
            username: profile.username,
            email: profile.email,
            height: profile.height || null,
            weight: profile.weight || null,
          });
        },

        setDailyStepGoal: (goal) => {
          const uid = get().uid;
          if (uid) {
            updateUserProfile(uid, { dailyStepGoal: goal }).catch(e => console.error(e));
          }
          set({ dailyStepGoal: goal });
        },

        setBodyMetrics: (metrics) => {
          const uid = get().uid;
          if (uid) {
            // const validMetrics = Object.fromEntries(Object.entries(metrics).filter(([_, v]) => v != null && v !== ''));
            const validMetrics = Object.fromEntries(Object.entries(metrics).filter(([_, v]) => v != null));
            if (Object.keys(validMetrics).length > 0) {
              updateUserProfile(uid, validMetrics).catch(e => console.error(e));
            }
          }
          set(metrics);
        },

        updateTodaySteps: (steps) => {
          const uid = get().uid;
          const todayStr = new Date().toISOString().split('T')[0];
          const currentHistory = get().stepHistory;
          const todayEntryIndex = currentHistory.findIndex(entry => entry.date === todayStr);

          // --- FIX: Prevenirea buclei infinite ---
          // Dacă intrarea pentru azi există și numărul de pași este identic, nu facem nimic.
          if (todayEntryIndex > -1 && currentHistory[todayEntryIndex].steps === steps) {
            return;
          }
          // -----------------------------------------
          
          // --- Logica de Throttling pentru salvarea în Cloud ---
          const stepsSinceLastSave = steps - lastCloudSavedSteps;
          if (uid && !isSaveOnCooldown && stepsSinceLastSave >= 50) {
            updateUserStepHistory(uid, todayStr, steps).catch(e => console.error(e));
            
            lastCloudSavedSteps = steps;
            isSaveOnCooldown = true;
            
            setTimeout(() => {
              isSaveOnCooldown = false;
            }, 60000); // 1 minut pauză
          }
          // ----------------------------------------------------

          // --- Actualizarea stării locale (se face mereu, instantaneu) ---
          let newHistory: StepHistoryEntry[];

          if (todayEntryIndex > -1) {
            newHistory = currentHistory.map((entry, index) =>
              index === todayEntryIndex ? { ...entry, steps } : entry
            );
          } else {
            newHistory = [...currentHistory, { date: todayStr, steps }];
          }
          
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          
          const cleanedHistory = newHistory.filter(entry => {
              const entryDate = new Date(entry.date);
              return entryDate >= thirtyDaysAgo;
          });

          set({ stepHistory: cleanedHistory });
        },

        clearUser: () => {
          set({ ...initialState });
        },

        
      };
    },
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);