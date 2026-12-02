import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { GlobalStyles } from "../constants/styles";

export const WINE_TYPE_LABELS: Record<string, string> = {
  RED: "Rouge",
  WHITE: "Blanc",
  PINK: "Rosé",
  SWEET: "Liquoreux",
  CHAMPAGNE: "Champagne",
  SPARKLING: "Pétillant",
};

const TYPE_STYLES: Record<string, { backgroundColor: string; color: string }> = {
  RED: { backgroundColor: "#E8C4AD", color: "#8A2A10" },
  WHITE: { backgroundColor: "#EDE0B0", color: "#7A5A10" },
  PINK: { backgroundColor: "#F0D0D8", color: "#8A2848" },
  SWEET: { backgroundColor: "#F0D8A8", color: "#7A4A08" },
  CHAMPAGNE: { backgroundColor: "#D0D6F5", color: "#3D4F9E" },
  SPARKLING: { backgroundColor: "#C4E0D0", color: "#2C6446" },
};

export function WineTypeBadge({ type, size = "compact" }: {
  type: string;
  size?: "compact" | "regular";
}) {
  const style = TYPE_STYLES[type];

  if (!style) return null;

  return (
    <View
      className={size === "regular" ? "py-1 px-3.5 rounded-full" : "py-[0.1875rem] px-2.5 rounded-full"}
      style={{ backgroundColor: style.backgroundColor }}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        className={size === "regular" ? "font-[DMSans] text-xs" : "font-[DMSansMedium] text-[0.625rem] uppercase tracking-[0.03125rem]"}
        style={{ color: style.color }}
      >
        {WINE_TYPE_LABELS[type]}
      </Text>
    </View>
  );
}

export function WineTypeOption({ type, selected, onPress }: {
  type: string;
  selected: boolean;
  onPress: () => void;
}) {
  const palette = TYPE_STYLES[type];
  if (!palette) return null;

  const label = WINE_TYPE_LABELS[type];
  return (
    <TouchableOpacity
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      aria-checked={selected}
      onPress={onPress}
      activeOpacity={0.75}
      style={styles.touchTarget}
    >
      <View style={[
        styles.option,
        { backgroundColor: palette.backgroundColor },
        selected && styles.selected,
      ]}>
        <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchTarget: {
    minWidth: 48,
    minHeight: 48,
    maxWidth: "100%",
    justifyContent: "center",
  },
  option: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontFamily: "DMSansMedium",
    fontSize: 14,
    textAlign: "center",
  },
  selected: {
    borderColor: GlobalStyles.colors.ink,
  },
});
