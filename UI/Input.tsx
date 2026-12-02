import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;

type InputProps = {
  label: string;
  isValid?: boolean;
  errorText?: string;
  suffix?: string;
  inputProps: TextInputProps;
};

export default function Input({ label, isValid = true, errorText, suffix, inputProps }: InputProps) {
  const [focused, setFocused] = useState(false);
  const { style, onFocus, onBlur, multiline, ...fieldProps } = inputProps;
  const control = (
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={colors.inkLight}
      {...fieldProps}
      multiline={multiline}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[styles.control, multiline && styles.multiline, focused && styles.focus, !isValid && styles.invalid, suffix && styles.hasSuffix, style]}
    />
  );
  return (
    <View style={styles.group}>
      <Text style={[styles.label, !isValid && styles.error]}>{label}</Text>
      {suffix ? (
        <View>
          {control}
          <View style={styles.suffix}>
            <Text accessible={false} importantForAccessibility="no" style={styles.label}>{suffix}</Text>
          </View>
        </View>
      ) : control}
      {!isValid && errorText && <Text accessibilityRole="alert" style={styles.error}>{errorText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginBottom: 14, gap: 6 },
  label: { fontFamily: "DMSansMedium", fontSize: 13, color: colors.inkMid },
  control: { minHeight: 52, borderWidth: 1.5, borderColor: colors.borderStrong, borderRadius: 12, padding: 12, backgroundColor: colors.bg, color: colors.ink, fontFamily: "DMSans", fontSize: 15 },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  hasSuffix: { paddingRight: 60 },
  suffix: { position: "absolute", right: 12, top: 0, bottom: 0, justifyContent: "center", pointerEvents: "none" },
  focus: { backgroundColor: colors.surface, borderColor: colors.terracotta },
  invalid: { backgroundColor: colors.errorMuted, borderColor: colors.error },
  error: { color: colors.error, fontFamily: "DMSans", fontSize: 13 },
});
