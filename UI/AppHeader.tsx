import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;

export default function AppHeader({ title, onBack, children }: {
  title: string;
  onBack?: () => void;
  children?: ReactNode;
}) {
  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
      <View style={styles.brandRow}>
        <Image source={require("../assets/vinotheque-logo.png")} style={styles.logo} />
        <Text style={styles.brand}>Vinothèque</Text>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.decorations}>
          <Image source={require("../assets/header-bell.png")} style={styles.icon} />
          <View style={styles.avatar}>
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
  brandRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 34, height: 34, borderRadius: 17 },
  brand: { flex: 1, color: colors.bgAlt, fontFamily: "CormorantGaramond", fontSize: 25 },
  decorations: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 22, height: 22 },
  avatar: { minWidth: 30, minHeight: 30, padding: 4, borderRadius: 20, justifyContent: "center", alignItems: "center", backgroundColor: colors.gold },
  initials: { color: colors.ink, fontFamily: "DMSans", fontSize: 11 },
  back: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, minWidth: 48 },
  chevron: { width: 18, height: 18 },
  backLabel: { color: colors.bgAlt, fontFamily: "DMSansMedium", fontSize: 15 },
  title: { color: "#FFFFFF", fontFamily: "PlayfairDisplay", fontSize: 25 },
});
