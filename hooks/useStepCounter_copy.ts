import { useState, useEffect, useCallback } from 'react';
import { Platform, AppState } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { useUserStore } from '@/store/userStore';

// --- Importuri și Tipuri pentru Health Connect (Android) ---
import {
  initialize,
  requestPermission,
  readRecords,
  StepsRecord,
} from 'react-native-health-connect';

// Definim tipurile corecte pe baza documentației
type HealthConnectPermission = {
  accessType: 'read' | 'write';
  recordType: 'Steps';
};
type HealthConnectPermissionResult = ['Steps', 'granted' | 'denied' | 'revoked'];

export const useStepCounter = () => {
  const { updateTodaySteps, stepHistory } = useUserStore();

  // Corectat: starea este boolean sau 'checking'
  const [isApiAvailable, setIsApiAvailable] = useState<'checking' | boolean>('checking');
  const [permissionStatus, setPermissionStatus] = useState('undetermined');
  const [isInitialized, setIsInitialized] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = stepHistory.find(entry => entry.date === todayStr);
  const currentSteps = todayEntry ? todayEntry.steps : 0;

  // --- Logica pentru Android cu Health Connect (CORECTATĂ) ---
  const fetchAndroidSteps = useCallback(async () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    try {
      const result = await readRecords('Steps', {
        timeRangeFilter: {
          operator: 'between',
          startTime: start.toISOString(),
          endTime: end.toISOString(),
        },
      });
      // Corectat: Folosim o conversie sigură
      const totalSteps = (result as unknown as StepsRecord[]).reduce((sum, record) => sum + record.count, 0);
      updateTodaySteps(totalSteps);
    } catch (error) {
      console.error("Failed to fetch steps from Health Connect:", error);
    }
  }, [updateTodaySteps]);

  // --- Logica pentru iOS cu Pedometer ---
  const initPedometer = useCallback(async () => {
    const available = await Pedometer.isAvailableAsync();
    setIsApiAvailable(available); // Corectat: trimitem boolean

    if (available) {
      const status = await Pedometer.requestPermissionsAsync();
      setPermissionStatus(status.status);

      if (status.granted) {
        const start = new Date();
        start.setHours(0, 0, 0, 0);
        const end = new Date();

        const pastStepCountResult = await Pedometer.getStepCountAsync(start, end);
        if (pastStepCountResult) {
          updateTodaySteps(pastStepCountResult.steps);
        }
      }
    }
  }, [updateTodaySteps]);

  // Efect pentru inițializarea bibliotecilor
  useEffect(() => {
    if (Platform.OS === 'android') {
      initialize().then(initialized => {
        setIsApiAvailable(initialized);
        setIsInitialized(initialized);
      });
    } else if (Platform.OS === 'ios') {
      initPedometer();
    }
  }, [initPedometer]);

  // Efect pentru a cere permisiunea DOAR DUPĂ ce Health Connect s-a inițializat
  useEffect(() => {
    if (isInitialized && Platform.OS === 'android') {
      requestPermission([{ accessType: 'read', recordType: 'Steps' } as HealthConnectPermission]).then(permissions => {
        // Corectat: Folosim o conversie în doi pași pentru a rezolva eroarea de tip
        const status = (permissions[0] as unknown as HealthConnectPermissionResult)[1];
        setPermissionStatus(status);
      });
    }
  }, [isInitialized]);

  // Efect pentru a prelua datele DOAR DUPĂ ce avem permisiunea
  useEffect(() => {
    if (permissionStatus === 'granted') {
      if (Platform.OS === 'android') {
        fetchAndroidSteps();
        const subscription = AppState.addEventListener('change', (nextAppState) => {
          if (nextAppState === 'active') {
            fetchAndroidSteps();
          }
        });
        return () => subscription.remove();
      }
    }
  }, [permissionStatus, fetchAndroidSteps]);

  return {
    currentSteps,
    isApiAvailable,
    permissionStatus,
  };
};
