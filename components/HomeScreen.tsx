import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useBottlesService } from "../api/apiState";
import { Bottle } from "../api/schema";
import { BottlePages } from "../constants/bottlePages";

const WINE_TYPE_CONFIG: Record<
  Bottle["type"],
  { label: string; color: string; borderColor?: string }
> = {
  RED: { label: "Rouge", color: "#8B1A1A" },
  WHITE: { label: "Blanc", color: "#EDD87A", borderColor: "#C8A845" },
  PINK: { label: "Rosé", color: "#E8A0A0" },
  SPARKLING: { label: "Efferv.", color: "#B8D9C8", borderColor: "#7CB39A" },
  CHAMPAGNE: { label: "Champagne", color: "#F5D060", borderColor: "#C9A120" },
  MUTED: { label: "Muté", color: "#C4956A" },
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const { getAllBottles } = useBottlesService();
  const bottles: Bottle[] = getAllBottles.data ?? [];
  const isLoading = getAllBottles.isLoading;

  const stats = useMemo(
    () => ({
      total: bottles.reduce((sum, b) => sum + (b.quantity ?? 1), 0),
      appellations: new Set(bottles.map((b) => b.appellation).filter(Boolean))
        .size,
      regions: new Set(bottles.map((b) => b.region).filter(Boolean)).size,
    }),
    [bottles],
  );

  const typeCounts = useMemo(
    () =>
      bottles.reduce<Partial<Record<Bottle["type"], number>>>((acc, b) => {
        acc[b.type] = (acc[b.type] ?? 0) + 1;
        return acc;
      }, {}),
    [bottles],
  );

  const recentBottles = useMemo(
    () =>
      [...bottles]
        .sort(
          (a, b) =>
            new Date(b.creationDate ?? 0).getTime() -
            new Date(a.creationDate ?? 0).getTime(),
        )
        .slice(0, 4),
    [bottles],
  );

  const goToCave = () => navigation.navigate(BottlePages.Cave as never);

  const goToBottle = (id: string) => {
    const parent = navigation.getParent();
    parent?.navigate(BottlePages.ManageBottle, { bottleId: id });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      {/* ── En-tête sombre ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <Image
            source={require("../assets/icon.png")}
            style={styles.logoImage}
          />
          <View style={styles.headerActions}>
            <Ionicons
              name="notifications-outline"
              size={22}
              color="rgba(255,255,255,0.55)"
            />
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>SR</Text>
            </View>
          </View>
        </View>

        <Text style={styles.greeting}>Bonjour, Stéphanie</Text>

        {isLoading ? (
          <ActivityIndicator
            color="#C4522A"
            size="small"
            style={{ marginTop: 20 }}
          />
        ) : (
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#C4522A" }]}>
                {stats.total}
              </Text>
              <Text style={styles.statLabel}>bouteilles</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#A67C2E" }]}>
                {stats.appellations}
              </Text>
              <Text style={styles.statLabel}>appellations</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: "#3D7A58" }]}>
                {stats.regions}
              </Text>
              <Text style={styles.statLabel}>régions</Text>
            </View>
          </View>
        )}
      </View>

      {/* ── Zone claire ── */}
      <View style={styles.content}>
        {/* Types de vin */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Types de vin</Text>
            <TouchableOpacity onPress={goToCave}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.typeGrid}>
            {(
              Object.entries(WINE_TYPE_CONFIG) as [
                Bottle["type"],
                (typeof WINE_TYPE_CONFIG)[Bottle["type"]],
              ][]
            ).map(([type, config]) => (
              <View key={type} style={styles.typeCard}>
                <View
                  style={[
                    styles.typeDot,
                    { backgroundColor: config.color },
                    config.borderColor
                      ? { borderWidth: 1, borderColor: config.borderColor }
                      : undefined,
                  ]}
                />
                <Text style={styles.typeLabel}>{config.label}</Text>
                <Text style={styles.typeCount}>{typeCounts[type] ?? 0}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Ajouts récents */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ajouts récents</Text>
            <TouchableOpacity onPress={goToCave}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {!isLoading && recentBottles.length === 0 ? (
            <Text style={styles.emptyText}>
              Votre cave est vide — ajoutez votre première bouteille.
            </Text>
          ) : (
            recentBottles.map((bottle) => (
              <TouchableOpacity
                key={bottle.id}
                style={styles.bottleCard}
                onPress={() => goToBottle(bottle.id)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.bottleTypeBar,
                    {
                      backgroundColor:
                        WINE_TYPE_CONFIG[bottle.type]?.color ?? "#C4522A",
                    },
                  ]}
                />
                <View style={styles.bottleInfo}>
                  <Text style={styles.bottleName} numberOfLines={1}>
                    {bottle.appellation || bottle.name}
                  </Text>
                  <Text style={styles.bottleProducer} numberOfLines={1}>
                    {bottle.name}
                  </Text>
                </View>
                <View style={styles.bottleRight}>
                  <Text style={styles.bottleVintage}>{bottle.vintage}</Text>
                  <Text style={styles.bottleQty}>×{bottle.quantity ?? 1}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#1A0C06" },
  screenContent: { flexGrow: 1 },

  header: {
    backgroundColor: "#1A0C06",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoImage: { width: 34, height: 34, borderRadius: 17 },
  appName: {
    color: "white",
    fontFamily: "CormorantGaramond",
    fontSize: 22,
    letterSpacing: 0.4,
  },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#A67C2E",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "white", fontFamily: "DMSans", fontSize: 11 },

  greeting: {
    color: "white",
    fontFamily: "CormorantGaramond",
    fontSize: 28,
    marginBottom: 18,
  },
  statsRow: { flexDirection: "row", gap: 8 },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  statValue: {
    fontFamily: "CormorantGaramondSemiBold",
    fontSize: 24,
    lineHeight: 28,
  },
  statLabel: {
    color: "rgba(255,255,255,0.4)",
    fontFamily: "DMSans",
    fontSize: 10,
    marginTop: 3,
  },

  content: {
    backgroundColor: "#FAF7F2",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 32,
    flexGrow: 1,
  },
  section: { marginBottom: 22 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontFamily: "DMSansMedium", fontSize: 14, color: "#2C1810" },
  seeAll: { fontFamily: "DMSans", fontSize: 12, color: "#C4522A" },

  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  typeCard: {
    width: "30.5%",
    backgroundColor: "white",
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#EDE8E1",
  },
  typeDot: { width: 18, height: 18, borderRadius: 9, marginBottom: 5 },
  typeLabel: {
    fontFamily: "DMSans",
    fontSize: 10,
    color: "#2C1810",
    textAlign: "center",
    lineHeight: 14,
  },
  typeCount: {
    fontFamily: "DMSans",
    fontSize: 10,
    color: "#9B8F87",
    marginTop: 2,
  },

  bottleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 12,
    marginBottom: 8,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#EDE8E1",
  },
  bottleTypeBar: { width: 4, alignSelf: "stretch" },
  bottleInfo: { flex: 1, paddingVertical: 12, paddingHorizontal: 12 },
  bottleName: {
    fontFamily: "CormorantGaramond",
    fontSize: 15,
    color: "#2C1810",
    marginBottom: 2,
  },
  bottleProducer: { fontFamily: "DMSans", fontSize: 11, color: "#9B8F87" },
  bottleRight: { paddingRight: 14, alignItems: "flex-end", gap: 4 },
  bottleVintage: {
    fontFamily: "CormorantGaramond",
    fontSize: 16,
    color: "#A67C2E",
  },
  bottleQty: { fontFamily: "DMSans", fontSize: 11, color: "#9B8F87" },

  emptyText: {
    fontFamily: "DMSans",
    fontSize: 13,
    color: "#9B8F87",
    textAlign: "center",
    marginTop: 16,
    fontStyle: "italic",
    lineHeight: 20,
  },
});
