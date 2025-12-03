// components/Forms/InputField.tsx
import React from "react";
import {
  TextInput,
  View,
  Text,
  Image,
  TouchableWithoutFeedback,
  Keyboard,
  useColorScheme, // Импортируем useColorScheme
} from "react-native";
import { colors } from "@/styles/theme"; // Импортируем цвета

// Определяем пропсы
interface InputFieldProps extends React.ComponentProps<typeof TextInput> {
  // Наследуем стандартные пропсы TextInput
  label?: string;
  icon?: any; // Тип для source Image
  secureTextEntry?: boolean;
  containerClassName?: string; // Для внешних отступов/ширины
  labelClassName?: string; // Доп. классы для лейбла
  inputWrapperClassName?: string; // Доп. классы для обертки поля
  inputClassName?: string; // Доп. классы для самого TextInput
  iconClassName?: string; // Доп. классы для иконки
  disabled?: boolean;
  // Убираем labelStyle, containerStyle, inputStyle, iconStyle - используем className
}

const InputField = ({
  label,
  icon,
  secureTextEntry = false,
  containerClassName = "",
  labelClassName = "",
  inputWrapperClassName = "",
  inputClassName = "",
  iconClassName = "",
  disabled = false,
  pointerEvents, // Этот проп может конфликтовать, лучше убрать если не используется специфично
  ...props // Остальные пропсы передаем в TextInput
}: InputFieldProps) => {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === "dark";

  // Определяем цвета динамически
  const placeholderColor = isDarkMode
    ? colors.darkTextPlaceholder
    : colors.textPlaceholder;
  const iconTintColor = isDarkMode
    ? colors.darkTextSecondary
    : colors.textSecondary;

  // Базовые классы для обертки TextInput
  const baseInputWrapperClasses = `
    h-14 flex flex-row justify-start items-center relative
    bg-gray-100 dark:bg-gray-700
    rounded-lg border
    border-gray-200 dark:border-gray-600
    focus-within:border-interactive dark:focus-within:border-darkInteractive
  `; // Убрали focus:, используем focus-within: для родителя

  // Стиль для disabled
  const disabledClasses = disabled ? "opacity-60" : "";

  return (
    // Убрали KeyboardAvoidingView и TouchableWithoutFeedback для упрощения,
    // можно вернуть, если есть проблемы с клавиатурой
    <View className={`my-2 w-full ${containerClassName} ${disabledClasses}`}>
      {/* Лейбл */}
      {label && (
        <Text
          className={`text-sm font-inter-medium text-textPrimary dark:text-darkTextPrimary mb-1.5 ${labelClassName}`}
        >
          {label}
        </Text>
      )}
      {/* Обертка для поля и иконки */}
      <View
        className={`${baseInputWrapperClasses} ${inputWrapperClassName}`}
        // pointerEvents={disabled ? 'none' : 'auto'} // Более правильный способ блокировки
      >
        {/* Иконка */}
        {icon && (
          <Image
            source={icon}
            className={`w-5 h-5 ml-4 mr-2 ${iconClassName}`}
            style={{ tintColor: iconTintColor }} // Устанавливаем цвет иконки
          />
        )}
        {/* Поле ввода */}
        <TextInput
          className={`
            flex-1 h-full px-4
            font-inter-regular text-base text-textPrimary dark:text-darkTextPrimary
            ${inputClassName}
          `}
          secureTextEntry={secureTextEntry}
          placeholderTextColor={placeholderColor} // Устанавливаем цвет плейсхолдера
          editable={!disabled} // Используем editable для блокировки
          {...props} // Передаем остальные пропсы (value, onChangeText и т.д.)
        />
      </View>
    </View>
  );
};

export default InputField;
