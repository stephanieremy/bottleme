import { View, Text } from "react-native";
import { GlobalStyles } from "../constants/styles";

const TYPE_STYLES = {
  region: {
    backgroundColor: GlobalStyles.colors.indigoMuted,
    color: GlobalStyles.colors.indigo,
  },
  quantity: {
    backgroundColor: GlobalStyles.colors.sageMuted,
    color: GlobalStyles.colors.sage,
  },
  price: {
    backgroundColor: GlobalStyles.colors.goldMuted,
    color: GlobalStyles.colors.gold,
  },
  outOfStock: {
    backgroundColor: GlobalStyles.colors.errorMuted,
    color: GlobalStyles.colors.error,
  },
};

export function BadgeInfo({ type, children }) {
  const style = TYPE_STYLES[type];

  if (!style) return null;

  return (
    <View
      className="py-[0.1875rem] px-2.5 rounded-full"
      style={{ backgroundColor: style.backgroundColor }}
    >
      <Text
        className="font-[DMSansMedium] text-[0.625rem] uppercase tracking-[0.03125rem]"
        style={{ color: style.color }}
      >
        {children}
      </Text>
    </View>
  );
}
