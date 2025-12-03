// src/components/layout/Screen.tsx
import React from "react";
// --- IMPORTURI NOI ---
import {View, ScrollView, KeyboardAvoidingView, Platform, RefreshControlProps} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * @file A fundamental wrapper component for all screens.
 * It handles safe areas, background color, optional scrolling, and keyboard avoiding behavior.
 */
interface ScreenProps {
  /**
   * The content to be rendered inside the screen.
   */
  children: React.ReactNode;
  /**
   * If true, the screen content will be wrapped in a ScrollView.
   * @default false
   */
  scrollable?: boolean;
  /**
   * If true, the screen will be wrapped in a KeyboardAvoidingView to prevent
   * the keyboard from covering input fields.
   * @default false
   */
  avoidKeyboard?: boolean;
  /**
   * Additional Tailwind CSS classes to apply to the main content container.
   */
  className?: string;
  /**
   * Dacă este true, folosește SafeAreaView pentru a respecta marginile sigure.
   * Dacă este false, folosește un simplu View.
   * @default true
   */
  useSafeArea?: boolean;

  refreshControl?: React.ReactElement<RefreshControlProps>;
}

const Screen = ({
  children,
  scrollable = false,
  avoidKeyboard = false,
  className = "",
  useSafeArea = true,
  refreshControl,
}: ScreenProps) => {
  const baseContainerClasses = "flex-1 bg-background dark:bg-darkBackground";

  // Conținutul principal (fie într-un ScrollView, fie într-un View normal)
  const content = scrollable ? (
    <ScrollView
      className={`flex-1 ${className}`}
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${className}`}>
      {children}
    </View>
  );

  // Alegem containerul exterior (SafeAreaView sau View simplu)
  const Container = useSafeArea ? SafeAreaView : View;

  return (
    <Container className={baseContainerClasses} >
      {/*
        Randăm condiționat `KeyboardAvoidingView` doar dacă este necesar.
      */}
      {avoidKeyboard ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          {content}
        </KeyboardAvoidingView>
      ) : (
        // Dacă nu avem nevoie de el, randăm direct conținutul
        content
      )}
    </Container>
  );
};

export default Screen;
