// src/styles/theme.ts

// --- Base Colors (Based on Recommendations) ---
const baseColors = {
  blue: {
    light: "#E0ECFB", // Светло-голубой (можно для акцентов)
    DEFAULT: "#007AFF", // Основной синий (Apple Blue - как рекомендовано)
    dark: "#0A60F6", // Темнее для состояний
  },
  gray: {
    // Шкала серых для текста, фонов, границ
    "50": "#F9FAFB", // Очень светлый, почти белый
    "100": "#F3F4F6", // Светлый фон (альтернатива белому)
    "200": "#E5E7EB", // Светлые границы
    "300": "#D1D5DB", // Неактивные элементы
    "400": "#9CA3AF", // Placeholder, второстепенные иконки
    "500": "#6B7280", // Второстепенный текст
    "600": "#4B5563", // Основной текст (на светлом фоне, если не черный)
    "700": "#374151", // Чуть темнее текст / Фон карточек (темная тема)
    "800": "#1F2937", // Еще темнее / Альтернативный фон (темная тема)
    "900": "#11182C", // Почти черный / Темный фон
    "950": "#0d1117", // Очень темный / Почти черный фон
  },
  green: {
    // Статусы
    DEFAULT: "#34C759", // Успех / Включено
    light: "#DEF7E5", // Светлый фон для success
    dark: "#278F45", // Темный зеленый
  },
  yellow: {
    DEFAULT: "#FF9500", // Предупреждение
    light: "#FFF3D5", // Светлый фон для warning
    dark: "#CC7A00", // Темный желтый/оранжевый
  },
  red: {
    DEFAULT: "#FF3B30", // Ошибка / Отказ
    light: "#FFE5E5", // Светлый фон для danger
    dark: "#D62D29", // Темный красный
  },
  white: "#FFFFFF",
  black: "#000000",
  transparent: "transparent",
};

// --- Semantic Colors (Highly Recommended for Readability & Theming) ---
export const colors = {
  // Включаем базовые цвета для прямого доступа, если нужно
  ...baseColors,

  // Семантические имена для светлой темы
  background: baseColors.gray["50"], // Или baseColors.white
  content: baseColors.white, // Фон для карточек/контейнеров
  textPrimary: baseColors.gray["900"], // Основной текст
  textSecondary: baseColors.gray["500"], // Второстепенный текст
  textPlaceholder: baseColors.gray["400"], // Текст плейсхолдеров
  textAccent: baseColors.blue.DEFAULT, // Акцентный текст (ссылки)
  textOnPrimary: baseColors.white, // Текст на кнопках с фоном primary
  border: baseColors.gray["200"], // Основной цвет границ
  interactive: baseColors.blue.DEFAULT, // Основной интерактивный цвет (кнопки, переключатели)
  interactiveHover: baseColors.blue.dark, // Цвет при наведении/нажатии
  success: baseColors.green.DEFAULT,
  warning: baseColors.yellow.DEFAULT,
  danger: baseColors.red.DEFAULT,
  successBg: baseColors.green.light, // Фон для success сообщений/статусов
  warningBg: baseColors.yellow.light,
  dangerBg: baseColors.red.light,

  // Семантические имена для темной темы (префиксы dark: в Tailwind)
  darkBackground: baseColors.gray["950"], // Или black
  darkContent: baseColors.gray["800"], // Фон карточек в темной теме
  darkTextPrimary: baseColors.gray["100"], // Основной текст (светлый)
  darkTextSecondary: baseColors.gray["400"], // Второстепенный текст (светлый)
  darkTextPlaceholder: baseColors.gray["500"],
  darkTextAccent: baseColors.blue.light, // Светло-синий акцент на темном фоне
  darkTextOnPrimary: baseColors.gray["950"], // Темный текст на светлой primary кнопке в темной теме
  darkBorder: baseColors.gray["700"], // Границы в темной теме
  darkInteractive: baseColors.blue.DEFAULT, // Можно оставить тот же синий
  darkInteractiveHover: baseColors.blue.light, // Или чуть светлее при нажатии
  darkSuccess: baseColors.green.DEFAULT,
  darkWarning: baseColors.yellow.DEFAULT,
  darkDanger: baseColors.red.DEFAULT,
  darkSuccessBg: "#1c3a26", // Темно-зеленый фон
  darkWarningBg: "#4d380b", // Темно-оранжевый фон
  darkDangerBg: "#521e1f", // Темно-красный фон
};

// --- Font Families ---
// Берем вашу структуру шрифтов Jakarta
export const fontFamilies = {
  Jakarta: ["Jakarta", "sans-serif"],
  JakartaBold: ["Jakarta-Bold", "sans-serif"],
  JakartaExtraBold: ["Jakarta-ExtraBold", "sans-serif"],
  JakartaExtraLight: ["Jakarta-ExtraLight", "sans-serif"],
  JakartaLight: ["Jakarta-Light", "sans-serif"],
  JakartaMedium: ["Jakarta-Medium", "sans-serif"],
  JakartaSemiBold: ["Jakarta-SemiBold", "sans-serif"],
  // Добавим алиас для удобства использования со стандартными классами Tailwind

  sans: ["Inter-Regular", "sans-serif"], // Основной шрифт
  "inter-regular": ["Inter-Regular", "sans-serif"],
  "inter-medium": ["Inter-Medium", "sans-serif"],
  "inter-semibold": ["Inter-SemiBold", "sans-serif"],
  "inter-bold": ["Inter-Bold", "sans-serif"],
  // sans: ["Jakarta", "sans-serif"], // font-sans будет использовать Jakarta
};

// --- Font Sizes ---
// Размеры как в первой рекомендации (в px для RN)
export const fontSizes = {
  xs: "12px",
  sm: "14px",
  base: "16px", // Стандартный текст
  lg: "18px",
  xl: "20px",
  "2xl": "24px", // Заголовки
  "3xl": "30px",
  "4xl": "36px",
  "5xl": "48px",
};

// --- Font Weights ---
// Сопоставляем имена Tailwind с вашими шрифтами (если не используете font-JakartaBold и т.д.)
// Или можно просто полагаться на ваши fontFamilies
export const fontWeights = {
  extralight: "200", // Соответствует JakartaExtraLight?
  light: "300", // JakartaLight
  normal: "400", // Jakarta (Regular)
  medium: "500", // JakartaMedium
  semibold: "600", // JakartaSemiBold
  bold: "700", // JakartaBold
  extrabold: "800", // JakartaExtraBold
};

// --- Spacing ---
// Шкала отступов (4px base)
export const spacing = {
  "0": "0px",
  px: "1px",
  "0.5": "2px",
  "1": "4px",
  "1.5": "6px",
  "2": "8px",
  "2.5": "10px",
  "3": "12px",
  "3.5": "14px",
  "4": "16px", // Base padding/margin
  "5": "20px",
  "6": "24px",
  "7": "28px",
  "8": "32px",
  "10": "40px",
  "12": "48px",
  "16": "64px",
  "20": "80px",
  "24": "96px",
};

// --- Border Radius ---
// Скругления углов
export const borderRadius = {
  none: "0px",
  sm: "4px",
  DEFAULT: "8px", // Стандартное для кнопок, инпутов
  md: "12px", // Для карточек?
  lg: "16px",
  xl: "24px",
  full: "9999px", // Круглые элементы
};
