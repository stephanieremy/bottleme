import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import type { BottomTabsParamList, RootStackParamList } from "../App";
import AppHeader from "../UI/AppHeader";
import ErrorOverlay from "../UI/ErrorOverlay";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { useBottlesService } from "../api/apiState";
import { useBottleScreenRefresh } from "../api/useBottleScreenRefresh";
import { BottlePages } from "../constants/bottlePages";
import { GlobalStyles } from "../constants/styles";
import { WineCard } from "./WineCard";

const { colors } = GlobalStyles;
const wineDots = {
  RED: require("../assets/wine-red.png"),
  WHITE: require("../assets/wine-white.png"),
  PINK: require("../assets/wine-rose.png"),
  SPARKLING: require("../assets/wine-sparkling.png"),
  CHAMPAGNE: require("../assets/wine-champagne.png"),
  SWEET: require("../assets/wine-sweet.png"),
};

function SectionHeading({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <View style={styles.sectionHeading}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`Voir tout, ${title}`} onPress={onPress} style={styles.seeAll}>
        <Text style={styles.link}>Voir tout</Text>
      </Pressable>
    </View>
  );
}

export default function HomeScreen({ navigation }: BottomTabScreenProps<BottomTabsParamList, typeof BottlePages.Accueil>) {
  const { getAllBottles } = useBottlesService(undefined, false);
  const refresh = useBottleScreenRefresh(getAllBottles.refetch);
  const bottles = getAllBottles.data ?? [];
  const recent = [...bottles].sort((a, b) => new Date(b.creationDate ?? 0).getTime() - new Date(a.creationDate ?? 0).getTime()).slice(0, 4);
  const stats = [
    { label: "bouteilles", total: bottles.reduce((sum, bottle) => sum + (bottle.quantity ?? 1), 0), color: colors.terraMuted },
    { label: "appellations", total: new Set(bottles.map((bottle) => bottle.appellation).filter(Boolean)).size, color: colors.goldMuted },
    { label: "régions", total: new Set(bottles.map((bottle) => bottle.region === "OTHER" ? bottle.customRegion : bottle.region).filter(Boolean)).size, color: colors.sageMuted },
  ];

  const goToCave = (wineType: string | null = null) => navigation.navigate(BottlePages.Cave, { wineType });
  const goToBottle = (id: string) => navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()
    ?.navigate(BottlePages.BottleDetail, { id });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.scroll}
      refreshControl={
        <RefreshControl refreshing={getAllBottles.isRefetching} onRefresh={refresh} />
      }
    >
      <AppHeader title="Accueil">
        {getAllBottles.isLoading ? (
          <ActivityIndicator color={colors.terraMuted} />
        ) : !getAllBottles.isError && (
          <View style={styles.stats}>
            {stats.map(({ label, total, color }) => (
              <View key={label} style={styles.stat}>
                <Text style={[styles.statTotal, { color }]}>{total}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        )}
      </AppHeader>
      {getAllBottles.isError ? (
        <ErrorOverlay message={getAllBottles.error?.message} onConfirm={() => getAllBottles.refetch()} />
      ) : (
        <SafeAreaView edges={["left", "right"]} style={styles.body}>
          <SectionHeading title="Types de vin" onPress={() => goToCave()} />
          <View style={styles.types}>
            {Object.entries(wineDots).map(([type, icon]) => (
              <TouchableOpacity
                key={type}
                accessibilityRole="button"
                accessibilityLabel={`Voir les vins : ${WINE_TYPE_LABELS[type]}`}
                onPress={() => goToCave(type)}
                activeOpacity={0.8}
                style={styles.type}
              >
                <Image source={icon} style={styles.dot} />
                <Text style={styles.typeName}>{WINE_TYPE_LABELS[type]}</Text>
                <Text style={styles.typeCount}>{bottles.filter((bottle) => bottle.type === type).length}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <SectionHeading title="Ajouts récents" onPress={() => goToCave()} />
          {!getAllBottles.isLoading && recent.length === 0 && (
            <Text style={styles.empty}>Votre cave est vide — ajoutez votre première bouteille.</Text>
          )}
          {recent.map((bottle) => <WineCard key={bottle.id} bottle={bottle} onPress={() => goToBottle(bottle.id)} />)}
        </SafeAreaView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ink },
  scroll: { flexGrow: 1 },
  stats: { flexDirection: "row", gap: 10, marginTop: 10 },
  stat: { flex: 1, backgroundColor: "rgba(255,255,255,0.07)", borderRadius: 12, padding: 8, alignItems: "center" },
  statTotal: { fontSize: 22, fontFamily: "CormorantGaramondSemiBold" },
  statLabel: { color: colors.bgAlt, fontFamily: "DMSans", fontSize: 11, textAlign: "center" },
  body: { flex: 1, backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  sectionHeading: { flexDirection: "row", gap: 12, justifyContent: "space-between", alignItems: "center" },
  sectionTitle: { flexShrink: 1, fontFamily: "DMSansMedium", fontSize: 14, color: colors.ink },
  seeAll: { minHeight: 48, minWidth: 48, justifyContent: "center" },
  link: { fontFamily: "DMSans", fontSize: 12, color: colors.actionText },
  types: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10 },
  type: { width: "32%", padding: 8, minHeight: 72, gap: 4, alignItems: "center", borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 10, backgroundColor: "#FFFFFF" },
  dot: { width: 18, height: 18 },
  typeName: { fontFamily: "DMSans", fontSize: 11, color: colors.ink, textAlign: "center" },
  typeCount: { fontFamily: "DMSans", fontSize: 11, color: colors.inkMid },
  empty: { fontFamily: "CormorantGaramond", fontSize: 16, color: colors.inkLight, textAlign: "center" },
});
