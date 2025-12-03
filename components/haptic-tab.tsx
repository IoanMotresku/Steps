import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';

/**
 * Un înlocuitor pentru butonul de tab care adaugă feedback haptic (o vibrație scurtă)
 * la apăsare, înainte de a executa navigația.
 */
export function HapticTab({ onPress, ...rest }: BottomTabBarButtonProps) {
  return (
    <Pressable
      {...rest} // Aplicăm restul proprietăților (style, accessibilityRole, etc.)
      onPress={(e) => {
        // 1. Executăm feedback-ul haptic
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        // 2. Apelăm funcția originală onPress, care se ocupă de navigație.
        // Verificăm dacă `onPress` există înainte de a-l apela.
        if (onPress) {
          onPress(e);
        }
      }}
    />
  );
}
