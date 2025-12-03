import { Tabs } from 'expo-router';
import React from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // <-- IMPORT CROSS-PLATFORM

import { HapticTab } from '@/components/haptic-tab';
import {colors, fontFamilies, fontSizes} from '@/styles/theme';
import {useColorScheme} from "react-native";

export default function TabLayout() {
  const scheme = useColorScheme(); // "light" sau "dark"

  const isDark = scheme === "dark";

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isDark
          ? colors.darkInteractive
          : colors.interactive, // Culoarea iconiței și a textului pentru tab-ul activ
        tabBarInactiveTintColor: isDark
          ? colors.darkTextSecondary
          : colors.textSecondary,
        tabBarStyle: {
          // Stilul containerului bar-ei de tab-uri
          backgroundColor: isDark ? colors.darkContent : colors.content, // Culoarea de fundal din tema ta
          borderTopColor: isDark ? colors.darkBorder : colors.border, // Culoarea liniei de sus
          // Poți adăuga și alte stiluri aici, ex: `height: 90`
        },

        tabBarLabelStyle: {
          // Stilul textului de sub iconiță
          fontFamily: fontFamilies.Jakarta[0], // Asigură-te că fontul este încărcat
          fontSize: parseInt(fontSizes.xs, 10),
        },
        headerShown: false,
        // tabBarButton: HapticTab, // <-- DEZACTIVAT TEMPORAR PENTRU TEST
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home-variant" size={28} color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Istoric',
          tabBarIcon: ({ color }) => <MaterialCommunityIcons name="chart-bar" size={28} color={color} />,
        }}
      />

    </Tabs>
  );
}
