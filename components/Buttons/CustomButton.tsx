// components/Buttons/CustomButton.tsx
import React from "react";
import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  Image,
} from "react-native";
import { colors } from "@/styles/theme";
// import { styled } from "nativewind";

interface CustomButtonProps {
  onPress?: () => void;
  title: string;
  variant?:
    | "primary"
    | "secondary"
    | "danger"
    | "success"
    | "outline"
    | "ghost";
  IconLeft?: React.ComponentType<{ style?: any; className?: string }>;
  IconRight?: React.ComponentType<{ style?: any; className?: string }>;
  className?: string;
  disabled?: boolean;
  isLoading?: boolean;
  textClassName?: string;
}

const CustomButton = ({
  onPress,
  title,
  variant = "primary",
  IconLeft,
  IconRight,
  className = "",
  disabled = false,
  isLoading = false,
  textClassName = "",
  ...props
}: CustomButtonProps) => {
  const isDisabled = disabled || isLoading;

  let baseClasses = "py-3 px-5 rounded-lg flex-row justify-center items-center";
  let textClasses = "text-base font-inter-semibold";
  let iconColor = colors.interactive;

  switch (variant) {
    case "secondary":
      baseClasses +=
        " border bg-transparent border-interactive dark:border-darkInteractive";
      textClasses += " text-interactive dark:text-darkTextAccent";
      iconColor = colors.interactive; // TODO: Нужен ли темный вариант цвета иконки?
      break;
    case "danger":
      baseClasses +=
        " bg-danger dark:bg-darkDanger border border-danger dark:border-darkDanger";
      textClasses += " text-white dark:text-gray-100";
      iconColor = colors.white; // TODO: Темный вариант?
      break;
    case "success":
      baseClasses +=
        " bg-success dark:bg-darkSuccess border border-success dark:border-darkSuccess";
      textClasses += " text-white dark:text-gray-100";
      iconColor = colors.white; // TODO: Темный вариант?
      break;
    case "outline":
      baseClasses +=
        " border bg-transparent border-border dark:border-darkBorder";
      textClasses += " text-textPrimary dark:text-darkTextPrimary";
      iconColor = colors.textPrimary; // TODO: Темный вариант?
      break;
    case "ghost":
      baseClasses += " bg-transparent border-none";
      textClasses += " text-interactive dark:text-darkTextAccent";
      iconColor = colors.interactive; // TODO: Темный вариант?
      break;
    case "primary":
    default:
      baseClasses +=
        " bg-interactive dark:bg-darkInteractive border border-interactive dark:border-darkInteractive"; // Правильно
      textClasses += " text-textOnPrimary dark:text-darkTextOnPrimary";
      iconColor = colors.textOnPrimary; // TODO: Нужен ли темный вариант цвета иконки? (darkTextOnPrimary может быть темным)
      break;
  }

  // TODO: Определить iconColor для темного режима, если нужно
  // const currentIconColor = useColorScheme() === 'dark' ? darkIconColor : iconColor;

  if (isDisabled) {
    baseClasses += " opacity-50";
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      className={`${baseClasses} ${className}`}
      activeOpacity={0.7}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={iconColor} className="mr-2" />
      ) : (
        IconLeft && (
          <IconLeft className="mr-2 w-4 h-4" style={{ tintColor: iconColor }} />
        )
      )}

      <Text className={`${textClasses} ${textClassName}`}>{title}</Text>

      {!isLoading && IconRight && (
        <IconRight className="ml-2 w-4 h-4" style={{ tintColor: iconColor }} />
      )}
    </TouchableOpacity>
  );
};

export default CustomButton;
