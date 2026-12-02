import type { ReactNode } from "react";
import { TouchableOpacity, StyleSheet, Text } from "react-native";
import { GlobalStyles } from "../constants/styles";

const TYPE_STYLES = {
  primary: { backgroundColor: GlobalStyles.colors.terracotta },
  secondary: {
    backgroundColor: GlobalStyles.colors.surface,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.borderStrong,
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: GlobalStyles.colors.terracotta,
  },
  sage: { backgroundColor: GlobalStyles.colors.sage },
  danger: { backgroundColor: GlobalStyles.colors.error },
};

const SIZE_STYLES = {
  sm: { paddingVertical: 8, paddingHorizontal: 18 },
  md: { paddingVertical: 12, paddingHorizontal: 28 },
  lg: { paddingVertical: 16, paddingHorizontal: 40 },
};

type ButtonProps = {
  type?: keyof typeof TYPE_STYLES;
  size?: keyof typeof SIZE_STYLES;
  children: ReactNode;
  onPress: () => void;
  disabled?: boolean;
};

function Button({ type = "primary", size = "md", children, onPress, disabled = false }: ButtonProps) {
  const lightText = type === "primary" || type === "sage" || type === "danger";
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.button,
        TYPE_STYLES[type],
        SIZE_STYLES[size],
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, type === "ghost" && styles.ghostLabel, lightText && styles.lightLabel]}>{children}</Text>
    </TouchableOpacity>
  );
}

export default Button;

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    minWidth: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
  },
  disabled: { opacity: 0.8 },
  label: {
    color: GlobalStyles.colors.ink,
    fontFamily: "DMSansMedium",
    fontSize: 15,
    textAlign: "center",
  },
  ghostLabel: { color: GlobalStyles.colors.actionText },
  lightLabel: {
    color: "#FFFFFF",
  },
});
