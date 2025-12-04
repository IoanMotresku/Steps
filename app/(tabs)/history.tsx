import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';

import { useUserStore, StepHistoryEntry } from '@/store/userStore';
import { colors } from '@/styles/theme';
import HistoryChart from '@/components/ui/HistoryChart';
import Screen from "@/components/layout/Screen"

const formatDate = (date: Date) => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const adjustedDate = new Date(date.getTime() + userTimezoneOffset);

  if (adjustedDate.toDateString() === today.toDateString()) return 'Azi';
  if (adjustedDate.toDateString() === yesterday.toDateString()) return 'Ieri';

  return adjustedDate.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'short' });
};

const HistoryItem = ({ item, goal }: { item: StepHistoryEntry; goal: number }) => {
  const progress = goal > 0 ? (item.steps / goal) * 100 : 0;
  const displayDate = formatDate(new Date(item.date));

  return (
    <View className="bg-content dark:bg-darkContent p-4 rounded-xl mb-3">
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-base font-semibold text-textPrimary dark:text-darkTextPrimary capitalize">
          {displayDate}
        </Text>
        <Text className="text-base font-bold text-interactive">
          {item.steps.toLocaleString('ro-RO')} pași
        </Text>
      </View>
      <View className="w-full bg-border dark:bg-darkBorder rounded-full h-2">
        <View
          style={{
            width: `${Math.min(progress, 100)}%`,
            backgroundColor: item.steps >= goal ? '#10B981' : colors.interactive
          }}
          className="h-2 rounded-full"
        />
      </View>
    </View>
  );
};

const HistoryScreen = () => {
  const { stepHistory, dailyStepGoal } = useUserStore();
  const [period, setPeriod] = React.useState<'week' | 'month' | 'year'>('week');

  // Sortăm istoricul o singură dată pentru listă, cel mai recent primul.
  const sortedHistory = React.useMemo(() =>
    [...stepHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [stepHistory]
  );

  return (
    <Screen>
      <FlatList
        data={sortedHistory}
        keyExtractor={(item) => item.date}
        renderItem={({ item }) => <HistoryItem item={item} goal={dailyStepGoal} />}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <Text className="text-2xl font-bold mt-6 mb-1 text-textPrimary dark:text-darkTextPrimary">
              Istoric
            </Text>
            <Text className="text-sm mb-6 text-textSecondary dark:text-darkTextSecondary">
              Performanța ta în timp
            </Text>

            {/* Butoane Filtre */}
            {/*<View className="flex-row bg-gray-100 dark:bg-slate-800 p-1 rounded-lg mb-4">*/}
            {/*  {(['week', 'month', 'year'] as const).map((p) => {*/}
            {/*    return (*/}
            {/*      <TouchableOpacity*/}
            {/*        key={p}*/}
            {/*        onPress={() => setPeriod(p)}*/}
            {/*        className="flex-1 items-center px-3 py-1.5 rounded-md" // Static className*/}
            {/*      >*/}
            {/*        <Text className="text-xs font-semibold capitalize text-gray-500 dark:text-gray-400"> /!* Static className *!/*/}
            {/*          {p === 'week' ? 'Săpt.' : p === 'month' ? 'Lună' : 'An'}*/}
            {/*        </Text>*/}
            {/*      </TouchableOpacity>*/}
            {/*    );*/}
            {/*  })}*/}
            {/*</View>*/}

{/* Graficul primește acum toate datele și perioada selectată */}
            <HistoryChart data={stepHistory} dailyGoal={dailyStepGoal} period={period} />

            <Text className="text-lg font-bold mt-8 mb-4 text-textPrimary dark:text-darkTextPrimary">
              Detalii pe zile
            </Text>
          </>
        }
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center mt-10">
            <Text className="text-textSecondary dark:text-darkTextSecondary">
              Nu există date recente.
            </Text>
          </View>
        }
      />
    </Screen>
  );
};

export default HistoryScreen;