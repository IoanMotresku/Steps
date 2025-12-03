import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import {
  initialize,
  requestPermission,
  getSdkStatus,
  aggregateRecord,
  // Tipurile
  type Permission,
  SdkAvailabilityStatus,
  type AggregateRecordResult,
} from 'react-native-health-connect';

const providerPackageName = 'com.google.android.apps.healthdata';

interface UseHealthConnectStepsReturn {
  steps: number;
  isLoading: boolean;
  error: string | null;
  isAvailable: boolean;
  fetchStepsData: (startDate: Date, endDate: Date) => Promise<void>;
}

export const useHealthConnectSteps = (): UseHealthConnectStepsReturn => {
  const [steps, setSteps] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean>(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const checkAvailability = async () => {
      try {
        const status = await getSdkStatus(providerPackageName);

        // Folosim enum-ul corect
        if (status === SdkAvailabilityStatus.SDK_AVAILABLE) { // <-- AICI ESTE CORECTURA
          setIsAvailable(true);
        } else {
          // Poți oferi un mesaj mai specific bazat pe status
          if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE) {
            setError('Health Connect SDK nu este disponibil pe acest dispozitiv.');
          } else if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
            setError('Te rugăm să actualizezi aplicația Health Connect.');
          } else {
            setError('Health Connect nu este instalat sau necesită configurare.');
          }
        }
      } catch (e: unknown) {
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('A apărut o eroare necunoscută la verificarea SDK-ului.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAvailability();
  }, []);

  // Funcția fetchStepsData rămâne identică cu cea de dinainte
  const fetchStepsData = async (startDate: Date, endDate: Date) => {
    if (!isAvailable) {
      setError('Health Connect nu este disponibil.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await initialize(providerPackageName);

      const permissions: Permission[] = [
        { accessType: 'read', recordType: 'Steps' },
      ];

      const grantedPermissions = await requestPermission(permissions, providerPackageName);

      const hasPermission = grantedPermissions.some(
        (p) => p.recordType === 'Steps' && p.accessType === 'read'
      );

      if (!hasPermission) {
        setError('Permisiunea pentru citirea pașilor a fost refuzată.');
        setIsLoading(false);
        return;
      }

      // --- ÎNCEPUT CORECTURĂ ---

      // Am șters <'Steps'> de pe apelul funcției de mai jos.
      // Lasă TypeScript să infereze tipul pe baza obiectului de opțiuni.
      const result = await aggregateRecord({
        recordType: 'Steps', // <-- TypeScript se va folosi de ASTA
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      });

      // 'result' va fi acum inferat corect ca:
      // { Steps: { count: number } }
      //
      // Eroarea ta anterioară (TS2339) va dispărea.

      // --- SFÂRȘIT CORECTURĂ ---

      // Această linie ar trebui să fie acum validă
      const totalSteps = result.Steps?.count ?? 0;
      setSteps(totalSteps);

    } catch (e: unknown) {
      if (e instanceof Error) {
        setError(`Eroare la citirea pașilor: ${e.message}`);
      } else {
        setError('A apărut o eroare necunoscută la citirea pașilor.');
      }
    } finally {
      setIsLoading(false);
    }
  };
  return {
    steps,
    isLoading,
    error,
    isAvailable,
    fetchStepsData,
  };
};