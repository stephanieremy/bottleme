import { View, Text } from "react-native";

const TYPE_STYLES = {
  RED: { backgroundColor: "#E8C4AD", color: "#8A2A10" },
  WHITE: { backgroundColor: "#EDE0B0", color: "#7A5A10" },
  PINK: { backgroundColor: "#F0D0D8", color: "#8A2848" },
  SWEET: { backgroundColor: "#F0D8A8", color: "#7A4A08" },
  CHAMPAGNE: { backgroundColor: "#D0D6F5", color: "#3D4F9E" },
  SPARKLING: { backgroundColor: "#C4E0D0", color: "#3D7A58" },
};

export function WineTypeBadge({ type }) {
  const style = TYPE_STYLES[type];

  if (!style) return null;

  return (
    <View
      className="py-[0.1875rem] px-2.5 rounded-full max-w-[4.375rem]"
      style={{ backgroundColor: style.backgroundColor }}
    >
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        className="font-[DMSansMedium] text-[0.625rem] uppercase tracking-[0.03125rem]"
        style={{ color: style.color }}
      >
        {type}
      </Text>
    </View>
  );
}
