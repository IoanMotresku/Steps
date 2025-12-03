import React, { useState, useMemo } from 'react';
import { View, Text } from 'react-native';
import Svg, { Rect, Text as SvgText, Line, G } from 'react-native-svg';
import { useColorScheme } from 'nativewind';
import { colors } from '@/styles/theme';
import { StepHistoryEntry } from '@/store/userStore';

interface HistoryChartProps {
  data: StepHistoryEntry[];
  dailyGoal?: number;
}

const HistoryChart: React.FC<HistoryChartProps> = ({ data, dailyGoal = 10000 }) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  // Culori
  const textColor = isDark ? colors.darkTextSecondary : colors.textSecondary;
  const highlightColor = colors.interactive;
  const goalLineColor = '#10B981';

  // Configurație dimensiuni
  const chartHeight = 180;
  const chartWidth = 320;
  const barWidth = 24;

  const chartData = useMemo(() => {
    return data.slice(0, 7).reverse();
  }, [data]);

  const dataCount = chartData.length;
  const gap = dataCount > 1
    ? (chartWidth - (dataCount * barWidth)) / (dataCount - 1)
    : 0;

  const maxSteps = Math.max(...chartData.map(d => d.steps), dailyGoal, 1);

  // Header Logic
  const activeIndex = selectedIndex !== null ? selectedIndex : dataCount - 1;
  const activeItem = chartData[activeIndex];

  const headerDate = activeItem ? new Date(activeItem.date).toLocaleDateString('ro-RO', {
    weekday: 'long', day: 'numeric', month: 'long'
  }) : '';

  return (
    <View className="p-4 bg-content dark:bg-darkContent rounded-2xl w-full">

      {/* --- HEADER --- */}
      <View className="mb-6">
        <Text className="text-textSecondary dark:text-darkTextSecondary text-xs font-medium uppercase mb-1">
          {selectedIndex !== null ? 'Zi Selectată' : 'Activitate Recentă'}
        </Text>
        <View className="flex-row items-end gap-2">
          <Text className="text-3xl font-bold text-textPrimary dark:text-darkTextPrimary">
            {activeItem ? activeItem.steps.toLocaleString() : 0}
          </Text>
          <Text className="text-sm text-textSecondary dark:text-darkTextSecondary mb-1.5">pași</Text>
        </View>
        <Text className="text-sm text-textSecondary dark:text-darkTextSecondary capitalize mt-1">
          {headerDate}
        </Text>
      </View>

      {/* --- GRAFIC --- */}
      {/* Folosim onStartShouldSetResponder pentru a permite atingerea pe View-ul parinte */}
      <View
        className="items-center"
        onStartShouldSetResponder={() => true}
        onTouchEnd={() => {
          // Opțional: Poți decomenta asta dacă vrei ca atingerea în afara barelor să reseteze selecția
          // setSelectedIndex(null);
        }}
      >
        <Svg height={chartHeight + 30} width={chartWidth}>

          {/* Linia de Țintă */}
          {dailyGoal > 0 && (
            <G>
              <Line
                x1="0"
                y1={chartHeight - (dailyGoal / maxSteps) * chartHeight}
                x2={chartWidth}
                y2={chartHeight - (dailyGoal / maxSteps) * chartHeight}
                stroke={goalLineColor}
                strokeWidth="1"
                strokeDasharray="4, 4"
                strokeOpacity={0.6}
              />
            </G>
          )}

          {/* Barele */}
          {chartData.map((item, index) => {
            const barHeight = (item.steps / maxSteps) * chartHeight;
            const x = index * (barWidth + gap);
            const y = chartHeight - barHeight;

            const dateObj = new Date(item.date);
            const dayLabel = dateObj.toLocaleDateString('ro-RO', { weekday: 'short' }).charAt(0).toUpperCase();

            const isSelected = selectedIndex === index;

            let fill = isDark ? '#374151' : '#E5E7EB';
            if (item.steps >= dailyGoal) fill = '#10B981';
            if (isSelected) fill = highlightColor;

            return (
              // IMPORTANT: Folosim <G> cu onPress.
              <G
                key={index}
                onPress={() => setSelectedIndex(index)}
              >

                {/* 1. Bara Vizuală (Desenată prima, deci e "jos") */}
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={fill}
                  rx={4}
                  opacity={isSelected || selectedIndex === null ? 1 : 0.6}
                />

                {/* 2. Textul Zilei */}
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 20}
                  fill={isSelected ? highlightColor : textColor}
                  fontSize="12"
                  fontWeight={isSelected ? "bold" : "normal"}
                  textAnchor="middle"
                >
                  {dayLabel}
                </SvgText>

                {/* 3. Zona de Atingere (Hitbox) - Desenată ULTIMA ca să fie PESTE tot */}
                {/* fill="rgba(0,0,0,0.01)" este crucial pentru touch events */}
                <Rect
                  x={x - gap / 2}
                  y={0} // De sus de tot
                  width={barWidth + gap}
                  height={chartHeight + 30} // Până jos de tot, inclusiv peste text
                  fill="rgba(0,0,0,0.01)"
                />
              </G>
            );
          })}
        </Svg>
      </View>
    </View>
  );
};

export default HistoryChart;