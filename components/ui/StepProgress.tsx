import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/styles/theme'; // Importăm culorile definite

interface StepProgressProps {
  steps: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

const StepProgress: React.FC<StepProgressProps> = ({
  steps = 0,
  goal = 10000,
  size = 200,
  strokeWidth = 20,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = goal > 0 ? steps / goal : 0;
  const strokeDashoffset = circumference - Math.min(progress, 1) * circumference;

  const progressColor = colors.interactive; // Folosim culoarea interactivă din tema ta

  return (
    <View className="relative items-center justify-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Cercul de fundal */}
        <Circle
          stroke={colors.border} // Culoare de fundal din tema
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* Cercul de progres */}
        <Circle
          stroke={progressColor}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} // Începem de sus
        />
      </Svg>
      {/* Textul din centru */}
      <View className="absolute">
        <Text className="text-4xl font-bold text-textPrimary dark:text-darkTextPrimary">
          {steps}
        </Text>
        <Text className="text-center text-base text-textSecondary dark:text-darkTextSecondary">
          / {goal}
        </Text>
      </View>
    </View>
  );
};

export default StepProgress;
