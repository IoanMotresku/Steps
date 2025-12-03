import { useState, useEffect, useCallback } from 'react';
import { Pedometer } from 'expo-sensors';
import { useUserStore } from '@/store/userStore';
import { getTodayStepCountFromServer } from '@/services/userService';

// Interfața hook-ului a fost simplificată. El nu mai returnează pașii,
// ci doar stările de încărcare și eroare.
interface UseLivePedometerReturn {
  isLoading: boolean;
  error: string | null;
  isAvailable: boolean;
}

export const useStepCounter = (): UseLivePedometerReturn => {
  const { uid, updateTodaySteps } = useUserStore();
  
  // Stări interne pentru a gestiona logica
  const [initialSteps, setInitialSteps] = useState(0);
  const [liveStepCount, setLiveStepCount] = useState(0);
  const [isPedometerAvailable, setIsPedometerAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Efect ce rulează o singură dată pentru a inițializa totul
  useEffect(() => {
    const initialSyncAndSubscribe = async () => {
      setIsLoading(true);
      try {
        // 1. Sincronizăm pașii de start (local vs server)
        const todayStr = new Date().toISOString().split('T')[0];
        const localSteps = useUserStore.getState().stepHistory.find(e => e.date === todayStr)?.steps || 0;
        
        let serverSteps = 0;
        if (uid) {
          serverSteps = await getTodayStepCountFromServer(uid);
        }

        const authoritativeSteps = Math.max(localSteps, serverSteps);
        setInitialSteps(authoritativeSteps);

        // Dacă e necesar, actualizăm store-ul cu valoarea corectă de la început
        updateTodaySteps(authoritativeSteps);

        // 2. Ne abonăm la Pedometer pentru pașii live
        const isAvailable = await Pedometer.isAvailableAsync();
        setIsPedometerAvailable(isAvailable);

        if (isAvailable) {
          const { status } = await Pedometer.requestPermissionsAsync();
          if (status === 'granted') {
            Pedometer.watchStepCount(result => {
              setLiveStepCount(result.steps);
            });
          } else {
            setError('Permisiunea pentru Pedometer a fost refuzată.');
          }
        } else {
          setError('Senzorul Pedometer nu este disponibil pe acest dispozitiv.');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'A apărut o eroare la Pedometer');
      } finally {
        setIsLoading(false);
      }
    };

    initialSyncAndSubscribe();
  }, [uid, updateTodaySteps]); // Dependințe: uid și funcția de update

  // Efect ce rulează de fiecare dată când se fac pași noi (live)
  useEffect(() => {
    // Calculăm noul total
    const newTotalSteps = initialSteps + liveStepCount;

    // Actualizăm store-ul global. Funcția `updateTodaySteps` are deja
    // logica de a preveni actualizări inutile dacă valoarea e aceeași.
    if (newTotalSteps > 0) {
      updateTodaySteps(newTotalSteps);
    }
  }, [liveStepCount, initialSteps, updateTodaySteps]);

  return {
    isLoading,
    error,
    isAvailable: isPedometerAvailable,
  };
};