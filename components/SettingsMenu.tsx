import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Modal, Pressable, TextInput, Platform, Animated, Easing, Dimensions } from 'react-native';
import { useUserStore } from '@/store/userStore';
import CustomButton from './Buttons/CustomButton';
import { logout } from '@/scripts/auth';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/styles/theme';
import Toast from 'react-native-toast-message';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface SettingsMenuProps {
  isVisible: boolean;
  onClose: () => void;
}

const SettingsMenu: React.FC<SettingsMenuProps> = ({ isVisible, onClose }) => {
  const { dailyStepGoal, setDailyStepGoal, height, weight, setBodyMetrics } = useUserStore();
  
  const [newGoal, setNewGoal] = useState(String(dailyStepGoal));
  const [newHeight, setNewHeight] = useState(String(height || ''));
  const [newWeight, setNewWeight] = useState(String(weight || ''));

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, fadeAnim, slideAnim]);

  useEffect(() => {
    if (isVisible) {
      setNewGoal(String(dailyStepGoal));
      setNewHeight(String(height || ''));
      setNewWeight(String(weight || ''));
    }
  }, [dailyStepGoal, height, weight, isVisible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: Dimensions.get('window').height,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handleSaveSettings = () => {
    const goalNumber = parseInt(newGoal, 10);
    const heightNumber = parseInt(newHeight, 10);
    const weightNumber = parseFloat(newWeight.replace(',', '.'));

    if (isNaN(goalNumber) || goalNumber <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Valoare invalidă',
        text2: 'Te rog introdu un număr pozitiv pentru obiectiv.'
      });
      return;
    }
    if (newHeight && (isNaN(heightNumber) || heightNumber <= 0)) {
      Toast.show({
        type: 'error',
        text1: 'Valoare invalidă',
        text2: 'Te rog introdu o înălțime validă.'
      });
      return;
    }
    if (newWeight && (isNaN(weightNumber) || weightNumber <= 0)) {
      Toast.show({
        type: 'error',
        text1: 'Valoare invalidă',
        text2: 'Te rog introdu o greutate validă.'
      });
      return;
    }

    console.log(weightNumber)
    setDailyStepGoal(goalNumber);
    setBodyMetrics({ height: heightNumber || undefined, weight: weightNumber || undefined });

    Toast.show({
      type: 'success',
      text1: 'Salvat',
      text2: 'Setările tale au fost salvate cu succes!'
    });

    handleClose();
  };

  const handleLogout = async () => {
    handleClose();
    // Așteaptă un pic pentru a permite animației să înceapă înainte de a naviga
    setTimeout(async () => {
      await logout();
    }, 100);
  };

  return (
    <Modal
      animationType="none"
      transparent={true}
      visible={isVisible}
      onRequestClose={handleClose}
    >
      <Pressable className="absolute inset-0" onPress={handleClose}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, backgroundColor: 'rgba(0,0,0,0.5)' }} />
      </Pressable>
      
      <View className="flex-1 justify-end" pointerEvents="box-none">
        <Animated.View 
          style={{
            transform: [{ translateY: slideAnim }],
            maxHeight: Dimensions.get('window').height * 0.9,
          }}
        >
          <KeyboardAwareScrollView
            keyboardShouldPersistTaps="handled"
            enableOnAndroid={true}
          >
            <View className="bg-content dark:bg-darkContent p-6 rounded-t-3xl pb-10">
              <View className="flex-row justify-between items-center mb-6">
                <Text className="text-xl font-bold text-textPrimary dark:text-darkTextPrimary">Meniu</Text>
                <Pressable onPress={handleClose}>
                  <MaterialCommunityIcons name="close" size={28} color={colors.textSecondary} />
                </Pressable>
              </View>

              <Text className="text-lg font-semibold mb-2 text-textPrimary dark:text-darkTextPrimary">Setări</Text>
              
              <Text className="text-base text-textSecondary dark:text-darkTextSecondary mb-1">Obiectiv zilnic (pași)</Text>
              <TextInput
                className="bg-background dark:bg-darkBackground p-4 rounded-lg text-textPrimary dark:text-darkTextPrimary text-lg mb-4"
                placeholder="Ex: 10000"
                keyboardType="number-pad"
                value={newGoal}
                onChangeText={setNewGoal}
              />

              <View className="flex-row gap-4">
                <View className="flex-1">
                  <Text className="text-base text-textSecondary dark:text-darkTextSecondary mb-1">Înălțime (cm)</Text>
                  <TextInput
                    className="bg-background dark:bg-darkBackground p-4 rounded-lg text-textPrimary dark:text-darkTextPrimary text-lg"
                    placeholder="Ex: 180"
                    keyboardType="number-pad"
                    value={newHeight}
                    onChangeText={setNewHeight}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-base text-textSecondary dark:text-darkTextSecondary mb-1">Greutate (kg)</Text>
                  <TextInput
                    className="bg-background dark:bg-darkBackground p-4 rounded-lg text-textPrimary dark:text-darkTextPrimary text-lg"
                    placeholder="Ex: 75.5"
                    keyboardType="decimal-pad"
                    value={newWeight}
                    onChangeText={setNewWeight}
                  />
                </View>
              </View>

              <CustomButton title="Salvează Setările" onPress={handleSaveSettings} className="mt-6" />

              <View className="border-t border-border dark:border-darkBorder my-6" />
              <CustomButton
                title="Delogare"
                onPress={handleLogout}
                className="bg-danger"
              />
            </View>
          </KeyboardAwareScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default SettingsMenu;
