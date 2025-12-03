import {useState, useEffect, useCallback} from 'react';
import { Platform } from 'react-native';
import {
  initialize,
  requestPermission,
  getSdkStatus,
  aggregateRecord,
  // Tipuri
  type Permission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

const providerPackageName = 'com.google.android.apps.healthdata';

interface UseHealthConnectStepsReturn {
  steps: number;
  isLoading: boolean;
  error: string | null;
  isAvailable: boolean;
  fetchStepsData: (startDate: Date, endDate: Date) => Promise<void>;
}

export const useStepCounter = (): UseHealthConnectStepsReturn => {
  const [steps, setSteps] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean>(false);

  // 1. Verificăm dacă Health Connect este instalat pe telefon
  useEffect(() => {
    if (Platform.OS !== 'android') {
      setIsLoading(false);
      return;
    }

    const checkAvailability = async () => {
      try {
        const status = await getSdkStatus(providerPackageName);
        console.log("Health Connect Status Code:", status);

        if (status === SdkAvailabilityStatus.SDK_AVAILABLE) {
          setIsAvailable(true);
          // console.log("succes")
        } else {
          // Gestionăm cazurile când nu e disponibil
          if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE) {
            setError('Health Connect SDK nu este disponibil pe acest dispozitiv.');
          } else if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
            setError('Te rugăm să actualizezi aplicația Health Connect din Play Store.');
          } else {
            setError('Health Connect nu este instalat sau necesită configurare.');
          }
        }
      } catch (e: unknown) {
        const errorMessage = e instanceof Error ? e.message : 'Eroare necunoscută la verificarea SDK';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    checkAvailability();
  }, []);

  // 2. Funcția care cere permisiuni și citește datele
  const fetchStepsData = useCallback (async (startDate: Date, endDate: Date) => {
    if (!isAvailable) {
      // Putem scoate eroarea de aici ca să nu apară roșu în UI cât timp se încarcă
      console.log("Încă nu este disponibil, aștept...");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await initialize(providerPackageName);

      const permissions: Permission[] = [
        { accessType: 'read', recordType: 'Steps' },
      ];

      const grantedPermissions = await requestPermission(permissions);
      console.log("Permisiuni primite de la Android:", JSON.stringify(grantedPermissions, null, 2));
      const hasPermission = grantedPermissions.some(
        (p) => p.recordType === 'Steps' && p.accessType === 'read'
      );

      if (!hasPermission) {
        setError('Nu ai acordat permisiunea de a citi pașii.');
        setIsLoading(false);
        return;
      }

      // --- CORECTURA 1: timeRangeFilter ---
      // Mutăm startTime și endTime în interiorul lui timeRangeFilter
      const result = await aggregateRecord({
        recordType: 'Steps',
        timeRangeFilter: {
          operator: 'between',
          startTime: startDate.toISOString(),
          endTime: endDate.toISOString(),
        },
      });

      // --- CORECTURA 2: Type Casting ---
      // TypeScript este confuz aici, așa că folosim 'as any' sau verificăm cheia
      // pentru a-i spune "ai încredere în noi, Steps există".
      // Alternativa sigură este:
      const stepsData = (result as any).Steps;

      const totalSteps = stepsData?.count ?? 0;

      setSteps(totalSteps);

    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'Eroare necunoscută la citirea pașilor.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);
  return {
    steps,
    isLoading,
    error,
    isAvailable,
    fetchStepsData,
  };
};