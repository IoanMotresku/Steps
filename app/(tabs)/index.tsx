import {Text, View, Linking, Platform, Pressable, ActivityIndicator, RefreshControl} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUserStore } from '@/store/userStore';
import { useStepCounter } from '@/hooks/useLivePedometer';
import StepProgress from '@/components/ui/StepProgress';
import StepStats from '@/components/ui/StepStats';
import CustomButton from '@/components/Buttons/CustomButton';
import { useState, useEffect, useCallback } from 'react';
import SettingsMenu from '@/components/SettingsMenu';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/styles/theme';
import Screen from "@/components/layout/Screen";
import { getTodayStepCountFromServer } from '@/services/userService';

// Componenta pentru Eroare / Permisiuni Refuzate
const ErrorView = ({ message }: { message: string }) => {
  return (
    <View className="flex-1 justify-center items-center p-8 bg-background dark:bg-darkBackground">
      <MaterialCommunityIcons name="alert-circle-outline" size={60} color={colors.danger || 'red'} />
      <Text className="text-xl font-bold text-center mt-4 text-textPrimary dark:text-darkTextPrimary">
        Atenție
      </Text>
      <Text className="text-base text-center mt-2 text-textSecondary dark:text-darkTextSecondary">
        {message}
      </Text>
      <CustomButton
        title="Deschide Setări"
        onPress={() => Linking.openSettings()}
        className="mt-6"
      />
    </View>
  );
};

export default function HomeScreen() {
  const { dailyStepGoal, username, weight, updateTodaySteps, uid, stepHistory } = useUserStore();

  // Hook-ul rulează în fundal pentru a porni pedometrul și a sincroniza datele
  const {
    isLoading,
    error,
    isAvailable,
  } = useStepCounter();

  const [isMenuVisible, setMenuVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // --- Sursa de adevăr pentru UI este acum direct store-ul ---
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = stepHistory.find(e => e.date === todayStr);
  const steps = todayEntry?.steps || 0;
  // ---------------------------------------------------------

  // Funcție pentru "Pull to Refresh"
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    
    const todayEntry = stepHistory.find(e => e.date === todayStr);
    const localSteps = todayEntry?.steps || 0;

    let serverSteps = 0;
    if (uid) {
      serverSteps = await getTodayStepCountFromServer(uid);
    }

    const authoritativeSteps = Math.max(localSteps, serverSteps);
    
    updateTodaySteps(authoritativeSteps);
    
    setRefreshing(false);
  }, [uid, stepHistory, updateTodaySteps, todayStr]);

  // --- State: Loading ---
  if (isLoading) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.content} />
          <Text className="mt-4 text-lg text-textSecondary dark:text-darkTextSecondary">
            Se sincronizează datele...
          </Text>
        </View>
      </Screen>
    );
  }

  // --- State: Error sau Health Connect Indisponibil ---
  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-background dark:bg-darkBackground">
        <ErrorView message={error} />
      </SafeAreaView>
    );
  }

  // --- State: Success (Afișare Dashboard) ---
  return (
    <View className="flex-1 bg-background dark:bg-darkBackground">
      <Screen
        scrollable
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        useSafeArea={true} // Asigură-te că Screen folosește SafeArea
      >
        <View className="p-6">
          {/* --- Header --- */}
          <View className="flex-row justify-between items-start">
            <View>
              <Text className="text-2xl font-inter-semibold text-textPrimary dark:text-darkTextPrimary">
                Activitatea de azi
              </Text>
              <Text className="text-base text-textSecondary dark:text-darkTextSecondary">
                Salut, {username || 'User'}!
              </Text>
            </View>
            <Pressable onPress={() => setMenuVisible(true)} className="p-2 pr-0">
              <MaterialCommunityIcons name="cog" size={28} color={colors.textSecondary} />
            </Pressable>
          </View>

          {/* --- Conținut Principal --- */}
          <View className="items-center my-10">
            <StepProgress steps={steps} goal={dailyStepGoal} />
          </View>

          <StepStats steps={steps} weight={weight} />

          {!isAvailable && Platform.OS === 'android' && (
            <Text className="text-red-500 text-center mt-4">
              Serviciul Health Connect nu pare să fie activ.
            </Text>
          )}
        </View>
      </Screen>

      {/* --- Meniul Modal (mutat în afara "Screen") --- */}
      <SettingsMenu
        isVisible={isMenuVisible}
        onClose={() => setMenuVisible(false)}
      />
    </View>
  );
}