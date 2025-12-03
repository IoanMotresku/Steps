import React from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/styles/theme';

interface StepStatsProps {
  steps: number;
  weight: number | null; // Greutatea în kg
}

// Funcție ajutătoare pentru formatarea numerelor
const formatNumber = (num: number, digits = 1) => {
  return num.toLocaleString('ro-RO', { maximumFractionDigits: digits }); // O singură zecimală e suficient
};

const StatItem = ({ iconName, value, unit, label }: { iconName: React.ComponentProps<typeof MaterialCommunityIcons>['name']; value: string; unit: string; label: string }) => (
  <View className="flex-1 items-center bg-content dark:bg-darkContent p-4 rounded-2xl">
    <MaterialCommunityIcons name={iconName} size={28} color={colors.interactive} />
    <Text className="text-xl font-bold mt-2 text-textPrimary dark:text-darkTextPrimary">
      {value}
      <Text className="text-sm font-normal text-textSecondary dark:text-darkTextSecondary"> {unit}</Text>
    </Text>
    <Text className="text-sm text-textSecondary dark:text-darkTextSecondary">{label}</Text>
  </View>
);

const StepStats: React.FC<StepStatsProps> = ({ steps, weight }) => {
  // --- Calcule actualizate ---

  // Distanța: 0.762m = lungimea medie a unui pas
  const distanceInKm = (steps * 0.762) / 1000 ;
  
  // Calorii: Folosim o formulă care include greutatea.
  // Factorul ~0.00058 corespunde conversiilor din pași în mile și lbs în kg.
  // Dacă nu avem greutate, caloriile sunt 0.
  const caloriesBurnt = weight ? steps * weight * 0.000584  : 0;

  return (
    <View className="w-full flex-row justify-between items-center gap-4 mt-8">
      <StatItem 
        iconName="fire"
        value={formatNumber(caloriesBurnt, 0)}
        unit="kcal"
        label="Calorii"
      />
      <StatItem 
        iconName="walk"
        value={formatNumber(distanceInKm, distanceInKm >=1 ? 1 : 2)}
        unit="km"
        label="Distanță"
      />
    </View>
  );
};

export default StepStats;
