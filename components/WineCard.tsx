import { Pressable, StyleSheet, Text, View } from "react-native";
import { WineTypeBadge } from "../UI/WineTypeBadge";
import type { Bottle } from "../api/schema";
import { GlobalStyles } from "../constants/styles";
import { bottleIdentity, bottleStock } from "./bottleDisplay";

const { colors } = GlobalStyles;

export function WineCard({ bottle, onPress }: { bottle: Bottle; onPress: () => void }) {
  const { title, origin } = bottleIdentity(bottle);
  const stock = bottleStock(bottle);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.heading}>
        <Text style={styles.title}>{title}</Text>
        {!!bottle.vintage && <Text style={styles.vintage}>{bottle.vintage}</Text>}
      </View>
      {!!origin && <Text style={styles.origin}>{origin}</Text>}
      <View style={styles.footer}>
        <WineTypeBadge type={bottle.type} size="regular" />
        {stock && (
          <View style={styles.stock}>
            <Text style={styles.stockLabel}>{stock}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 128,
    padding: 20,
    gap: 12,
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
    borderWidth: 1,
    borderRadius: 16,
  },
  pressed: { backgroundColor: colors.bgAlt },
  heading: { flexDirection: "row", gap: 12, alignItems: "baseline", flexWrap: "wrap" },
  title: { flexGrow: 1, flexShrink: 1, flexBasis: 140, fontFamily: "PlayfairDisplay", fontSize: 22, color: colors.ink },
  vintage: { fontFamily: "PlayfairDisplay", fontSize: 21, color: colors.goldText },
  origin: { fontFamily: "DMSans", fontSize: 14, color: colors.inkMid },
  footer: {
    marginTop: "auto",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
  },
  stock: {
    marginLeft: "auto",
    backgroundColor: colors.sageMuted,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  stockLabel: { fontFamily: "DMSansMedium", color: colors.ink, fontSize: 13 },
});
