import { useContext, type ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GlobalStyles } from "../constants/styles";
import { ReadyToDrinkContext } from "../components/ReadyToDrinkProvider";

const { colors } = GlobalStyles;

export default function AppHeader({ title, onBack, children }: {
  title: string;
  onBack?: () => void;
  children?: ReactNode;
}) {
  const readyToDrink = useContext(ReadyToDrinkContext);
  const count = readyToDrink?.wines.length ?? 0;
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={require("../assets/vinotheque-logo.png")} style={styles.logo} />
        <Text style={styles.brand}>Vinothèque</Text>
        <View style={styles.decorations}>
          {readyToDrink && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={count === 0 || readyToDrink.error ? "Prêts à boire" : `Prêts à boire, ${count} ${count === 1 ? "vin" : "vins"}`}
              onPress={readyToDrink.open}
              style={({ pressed }) => [styles.readyButton, pressed && styles.pressed]}
            >
              <Image source={require("../assets/ready-to-drink-bottle.png")} style={styles.readyIcon} accessible={false} />
              {count > 0 && !readyToDrink.error && (
                <View style={styles.badge} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <Text style={styles.badgeLabel} maxFontSizeMultiplier={1.3}>{count > 99 ? "99+" : count}</Text>
                </View>
              )}
            </Pressable>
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
  decorations: { flexDirection: "row", alignItems: "center", gap: 2 },
  readyButton: { width: 48, minHeight: 48, alignItems: "flex-start", justifyContent: "center", paddingLeft: 6 },
  readyIcon: { width: 24, height: 24 },
  pressed: { opacity: 0.75 },
  badge: { position: "absolute", top: 0, right: 2, borderRadius: 999, minWidth: 22, minHeight: 22, paddingHorizontal: 5, justifyContent: "center", alignItems: "center", backgroundColor: colors.terraMuted },
  badgeLabel: { fontFamily: "DMSansMedium", fontSize: 13, color: colors.ink },
  avatar: { minWidth: 30, minHeight: 30, padding: 4, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: colors.gold },
  initials: { color: colors.ink, fontFamily: "DMSans", fontSize: 11 },
  back: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, minWidth: 48 },
  chevron: { width: 18, height: 18 },
  backLabel: { color: colors.bgAlt, fontFamily: "DMSansMedium", fontSize: 15 },
  title: { color: "#FFFFFF", fontFamily: "PlayfairDisplay", fontSize: 25 },
});
