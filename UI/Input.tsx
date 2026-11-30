import { Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { GlobalStyles } from "../constants/styles";

type InputProps = {
  label: string;
  isValid?: boolean;
  errorText?: string;
  inputProps: TextInputProps;
};

function Input({ label, isValid = true, errorText, inputProps }: InputProps) {
  const fontClasses = inputProps?.multiline
    ? "font-[DMSans] text-base leading-6"
    : "font-[DMSans] text-[0.9375rem]";

  const borderBgClasses = !isValid
    ? "border-error bg-errorMuted"
    : "border-border bg-surface";

  return (
    <View className="mb-4">
      {label && (
        <Text
          className={`font-[DMSans] text-[0.6875rem] font-medium uppercase tracking-[0.0625rem] mb-2 ${
            isValid ? "text-inkMid" : "text-error"
          }`}
        >
          {label}
        </Text>
      )}
      <TextInput
        className={`rounded-xl border-[0.09375rem] py-3 px-4 text-ink ${fontClasses} ${borderBgClasses} ${
          inputProps?.multiline ? "min-h-[5.625rem]" : ""
        }`}
        style={inputProps?.multiline ? { textAlignVertical: "top" } : undefined}
        accessibilityLabel={label}
        placeholderTextColor={GlobalStyles.colors.inkMid}
        {...inputProps}
      />
      {!isValid && errorText && (
        <Text className="font-[DMSans] text-xs text-error mt-1">
          {errorText}
        </Text>
      )}
    </View>
  );
}

export default Input;
