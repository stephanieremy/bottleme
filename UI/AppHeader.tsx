import { useContext, type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GlobalStyles } from "../constants/styles";
import { WineMaturityContext } from "../components/WineMaturityProvider";

const { colors } = GlobalStyles;

export default function AppHeader({ title, onBack, children }: {
  title: string;
  onBack?: () => void;
  children?: ReactNode;
}) {
  const wineMaturity = useContext(WineMaturityContext);
  const count = wineMaturity?.wines.length ?? 0;
  const showCount = count > 0 && !wineMaturity?.error;
  const badgeWidth = count > 99 ? 40 : count > 9 ? 30 : 22;
  const readyButtonWidth = showCount ? Math.max(48, badgeWidth + 20) : 48;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={require("../assets/vinotheque-logo.png")} style={styles.logo} />
        <Text style={styles.brand}>Vinothèque</Text>
        <View style={styles.decorations}>
          {wineMaturity && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={showCount ? `Prêts à boire, ${count} ${count === 1 ? "vin" : "vins"}` : "Prêts à boire"}
              onPress={wineMaturity.open}
              activeOpacity={0.75}
              style={[styles.readyButton, { width: readyButtonWidth }]}
            >
              <Image source={require("../assets/ready-to-drink-bottle.png")} style={styles.readyIcon} resizeMode="contain" accessible={false} />
              {showCount && (
                <View style={[styles.badge, { width: badgeWidth }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Text style={styles.badgeLabel} numberOfLines={1} maxFontSizeMultiplier={1.3}>{count > 99 ? "99+" : count}</Text>
                </View>
              )}
            </TouchableOpacity>
          )}
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.avatar}>
            <Text style={styles.initials}>SR</Text>
          </View>
        </View>
      </View>
      {onBack && (
        <Pressable onPress={onBack} accessibilityRole="button" style={styles.back}>
          <Image source={require("../assets/bottle-detail-back.png")} style={styles.chevron} />
          <Text style={styles.backLabel}>Retour</Text>
        </Pressable>
      )}
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.ink, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, gap: 10 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, marginVertical: -7 },
  logo: { width: 34, height: 34, borderRadius: 17 },
  brand: { flex: 1, color: colors.bgAlt, fontFamily: "CormorantGaramond", fontSize: 25 },
  decorations: { flexDirection: "row", alignItems: "center", flexShrink: 0, gap: 4 },
  readyButton: {
    position: "relative", minHeight: 48, flexShrink: 0, alignItems: "flex-start", justifyContent: "center",
    paddingLeft: 4,
  },
  readyIcon: { width: 24, height: 24 },
  badge: {
    position: "absolute", top: 2, right: 0, borderRadius: 999, minHeight: 22, paddingVertical: 2,
    justifyContent: "center", alignItems: "center", backgroundColor: colors.terraMuted,
  },
  badgeLabel: { fontFamily: "DMSansMedium", fontSize: 13, color: colors.ink },
  avatar: { minWidth: 30, minHeight: 30, padding: 4, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: colors.gold },
  initials: { color: colors.ink, fontFamily: "DMSans", fontSize: 11 },
  back: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, minWidth: 48 },
  chevron: { width: 18, height: 18 },
  backLabel: { color: colors.bgAlt, fontFamily: "DMSansMedium", fontSize: 15 },
  title: { color: "#FFFFFF", fontFamily: "PlayfairDisplay", fontSize: 25 },
});
