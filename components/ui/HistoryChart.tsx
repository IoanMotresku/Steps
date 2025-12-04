import React, { useMemo, useState } from 'react';
import { View, Text, Dimensions, TouchableOpacity, TextStyle } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { useColorScheme } from 'nativewind';
import { StepHistoryEntry } from '@/store/userStore';
import { colors } from '@/styles/theme';

interface HistoryChartProps {
  data: StepHistoryEntry[];
  dailyGoal?: number;
  period?: 'week' | 'month' | 'year';
}

const HistoryChart: React.FC<HistoryChartProps> = ({ data, dailyGoal = 10000 }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [activePeriod, setActivePeriod] = useState<'week' | 'month' | 'year'>('week');

  // 1. REZOLVARE ESLINT: Optimizăm THEME cu useMemo ca să nu se recreeze la fiecare render
  const THEME = useMemo(() => ({
    background: isDark ? colors.darkContent : colors.content,
    textPrimary: isDark ? colors.darkTextPrimary : colors.textPrimary,
    textSecondary: isDark ? colors.darkTextSecondary : colors.textSecondary,
    barActive: isDark ? colors.darkInteractive : colors.interactive,
    barSuccess: isDark ? colors.darkSuccess : colors.success,
    labelColor: isDark ? colors.darkTextAccent : colors.textAccent,
    gridLines: isDark ? '#374151' : '#E5E7EB',
    borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
    activeButtonBg: isDark ? colors.darkInteractive : colors.interactive,
  }), [isDark]);

  const screenWidth = Dimensions.get('window').width;
  const parentPadding = 32;
  const yAxisLabelWidth = 40;
  const availableWidth = screenWidth - parentPadding - yAxisLabelWidth;

  let barWidth = 24;
  let spacing = 30;
  let labelFontSize = 10;

  if (activePeriod === 'month') {
    barWidth = 12;
    spacing = 32;
    labelFontSize = 9;
  } else if (activePeriod === 'year') {
    barWidth = 20;
    spacing = 32;
  }

  const calculateAdaptiveMaxValue = (val: number) => {
    if (val === 0) return 1000;
    const magnitude = Math.pow(10, Math.floor(Math.log10(val)));
    const normalized = val / magnitude;
    let niceNormalized;
    if (normalized <= 1) niceNormalized = 1;
    else if (normalized <= 1.5) niceNormalized = 1.5;
    else if (normalized <= 2) niceNormalized = 2;
    else if (normalized <= 3) niceNormalized = 3;
    else if (normalized <= 5) niceNormalized = 5;
    else if (normalized <= 8) niceNormalized = 8;
    else niceNormalized = 10;
    return niceNormalized * magnitude;
  };

  const chartData = useMemo(() => {
    const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // 2. REZOLVARE TS7034: Definim explicit tipul array-ului ca 'any[]' pentru simplitate
    let processed: any[] = [];

    const renderTopLabel = (val: number, isGoalMet: boolean) => {
      if (val === 0) return null;
      return (
        <View style={{ marginBottom: 8, alignItems: 'center', zIndex: 1000, height: 20, minWidth: barWidth }}>
          <Text style={{ color: isGoalMet ? THEME.barSuccess : THEME.labelColor, fontSize: labelFontSize, fontWeight: 'bold', textAlign: 'center', width: 40 }} numberOfLines={1}>
            {val >= 1000 ? `${Number((val/1000).toFixed(1))}k` : val}
          </Text>
        </View>
      );
    };

    if (activePeriod === 'week') {
      processed = sortedData.slice(-7).map(d => ({
        value: d.steps,
        label: new Date(d.date).toLocaleDateString('ro-RO', { weekday: 'short' }).charAt(0).toUpperCase(),
        frontColor: d.steps >= dailyGoal ? THEME.barSuccess : THEME.barActive,
        topLabelComponent: () => renderTopLabel(d.steps, d.steps >= dailyGoal),
      }));
    }
    else if (activePeriod === 'month') {
      processed = sortedData.slice(-30).map(d => ({
        value: d.steps,
        label: new Date(d.date).getDate().toString(),
        frontColor: d.steps >= dailyGoal ? THEME.barSuccess : THEME.barActive,
        topLabelComponent: () => renderTopLabel(d.steps, d.steps >= dailyGoal),
      }));
    }
    else if (activePeriod === 'year') {
      const monthlyData: Record<string, { total: number, days: number }> = {};
      sortedData.forEach(d => {
        const sortKey = d.date.substring(0, 7);
        if (!monthlyData[sortKey]) monthlyData[sortKey] = { total: 0, days: 0 };
        monthlyData[sortKey].total += d.steps;
        monthlyData[sortKey].days += 1;
      });
      const sortedMonths = Object.keys(monthlyData).sort().slice(-12);
      processed = sortedMonths.map(key => {
        const dateObj = new Date(key + '-01');
        const label = dateObj.toLocaleDateString('ro-RO', { month: 'short' }).substring(0, 3);
        const { total, days } = monthlyData[key];
        const dailyAvg = days > 0 ? total / days : 0;
        const isGoalMet = dailyAvg >= dailyGoal;
        return {
          value: total,
          label: label,
          frontColor: isGoalMet ? THEME.barSuccess : THEME.barActive,
          topLabelComponent: () => renderTopLabel(total, isGoalMet),
        };
      });
    }
    return processed;
  }, [data, activePeriod, dailyGoal, THEME, barWidth, labelFontSize]);

  // Scalare si Medie
  const maxDataValue = Math.max(...chartData.map((d: any) => d.value), 0);
  let baseline = 0;
  if (activePeriod !== 'year') baseline = dailyGoal;
  const rawMax = Math.max(maxDataValue, baseline);

  // 3. REZOLVARE 'niceMax is redundant': Folosim direct variabila maxValue
  const maxValue = calculateAdaptiveMaxValue(rawMax * 1.2);
  const noOfSections = 4;

  const calculateOverallAverage = () => {
    if (chartData.length === 0) return 0;
    const total = chartData.reduce((acc: number, item: any) => acc + item.value, 0);
    return Math.round(total / chartData.length);
  };
  const averageSteps = calculateOverallAverage();
  const averageLabel = activePeriod === 'year' ? 'Medie Lunară' : 'Medie Zilnică';

  // 4. REZOLVARE TS2769: Definim explicit return type ca TextStyle și folosim 'as const'
  const getButtonTextStyle = (isActive: boolean): TextStyle => ({
    fontSize: 12,
    fontWeight: isActive ? '700' : '500',
    color: isActive ? '#FFFFFF' : THEME.textSecondary,
    textAlign: 'center' as const // TypeScript știe acum că e exact 'center', nu string generic
  });

  return (
    <View className="p-4 rounded-2xl w-full shadow-sm" style={{ backgroundColor: THEME.background }}>

      {/* HEADER + SELECTOR */}
      <View className="mb-6">
        <View className="mb-4">
          <Text className="text-xs font-medium uppercase mb-1" style={{ color: THEME.textSecondary }}>{averageLabel}</Text>
          <View className="flex-row items-end gap-1">
            <Text className="text-3xl font-bold" style={{ color: THEME.textPrimary }}>{averageSteps.toLocaleString()}</Text>
            <Text className="text-sm mb-1.5" style={{ color: THEME.textSecondary }}>pași</Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: THEME.borderColor,
            overflow: 'hidden',
            backgroundColor: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.5)'
          }}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActivePeriod('week')}
            style={{
              flex: 1,
              paddingVertical: 8,
              backgroundColor: activePeriod === 'week' ? THEME.activeButtonBg : 'transparent',
              borderRightWidth: 1,
              borderRightColor: THEME.borderColor
            }}
          >
            <Text style={getButtonTextStyle(activePeriod === 'week')}>Săpt.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActivePeriod('month')}
            style={{
              flex: 1,
              paddingVertical: 8,
              backgroundColor: activePeriod === 'month' ? THEME.activeButtonBg : 'transparent',
              borderRightWidth: 1,
              borderRightColor: THEME.borderColor
            }}
          >
            <Text style={getButtonTextStyle(activePeriod === 'month')}>Lună</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActivePeriod('year')}
            style={{
              flex: 1,
              paddingVertical: 8,
              backgroundColor: activePeriod === 'year' ? THEME.activeButtonBg : 'transparent'
            }}
          >
            <Text style={getButtonTextStyle(activePeriod === 'year')}>An</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CHART */}
      <View style={{ width: '100%', overflow: 'hidden', alignItems: 'flex-start' }}>
        <BarChart
          key={`${activePeriod}-${chartData.length}-${maxValue}`}
          data={chartData}
          width={availableWidth}
          height={200}
          barWidth={barWidth}
          spacing={spacing}
          initialSpacing={10}
          endSpacing={40}
          noOfSections={noOfSections}
          maxValue={maxValue}
          stepValue={maxValue / noOfSections}
          hideRules={false}
          rulesType="solid"
          rulesColor={THEME.gridLines}
          rulesThickness={0.5}
          yAxisThickness={0}
          yAxisTextStyle={{ color: THEME.textSecondary, fontSize: 10 }}
          yAxisLabelWidth={yAxisLabelWidth}
          yAxisLabelTexts={Array.from({length: noOfSections + 1}).map((_, i) => {
            const val = (maxValue / noOfSections) * i;
            return val >= 1000 ? `${Number((val/1000).toFixed(1))}k` : Math.round(val).toString();
          })}
          xAxisThickness={0}
          xAxisLabelTextStyle={{ color: THEME.textSecondary, fontSize: 11, textAlign: 'center' }}
          showReferenceLine1={activePeriod !== 'year'}
          referenceLine1Position={dailyGoal}
          // 5. REZOLVARE TS2353: Am șters 'opacity' de aici
          referenceLine1Config={{ color: THEME.barSuccess, dashWidth: 4, dashGap: 4, thickness: 1 }}
          scrollToEnd={activePeriod === 'month'}
          isAnimated
          animationDuration={500}
        />
      </View>
    </View>
  );
};

export default HistoryChart;