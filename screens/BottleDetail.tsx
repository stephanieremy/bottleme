import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useState, type ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBottlesService } from "../api/apiState";
import { GlobalStyles } from "../constants/styles";
import { BottlePages } from "../constants/bottlePages";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import { WineTypeBadge } from "../UI/WineTypeBadge";
import { WINE_REGION_LABELS } from "../constants/wineRegions";
import { bottleIdentity, bottleStock } from "../components/bottleDisplay";
import Button from "../UI/Button";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";

const { colors } = GlobalStyles;
const priceFormat = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 20,
});

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={[styles.panel, styles.section]}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function DetailValue({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

type BottleDetailProps = NativeStackScreenProps<RootStackParamList, typeof BottlePages.BottleDetail>;

function BottleDetail({ route, navigation }: BottleDetailProps) {
  const bottleId = route.params.id;
  const [error, setError] = useState<string | null>(null);
  const { getBottle, deleteBottle } = useBottlesService(bottleId);

  async function deleteBottleHandler() {
    try {
      await deleteBottle.mutateAsync(bottleId);
      navigation.goBack();
    } catch {
      setError("Cette bouteille n’a pas pu être supprimée.");
    }
  }

  const bottle = getBottle.data;
  let content: ReactNode = null;

  if (getBottle.isLoading || deleteBottle.isPending) {
    content = <LoadingOverlay />;
  } else if (getBottle.isError) {
    content = <ErrorOverlay message={getBottle.error?.message} onConfirm={() => getBottle.refetch()} />;
  } else if (error) {
    content = <ErrorOverlay message={error} onConfirm={() => setError(null)} />;
  } else if (bottle) {
    const { title, origin } = bottleIdentity(bottle);
    const region = bottle.region?.trim();
    const regionLabel = region === "OTHER"
      ? bottle.customRegion?.trim()
      : WINE_REGION_LABELS[region ?? ""] ?? region;
    const notes = bottle.notes?.trim();
    const stock = bottleStock(bottle);
    const { price } = bottle;

    content = (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={[styles.panel, styles.identity]}>
          <View style={styles.identityRow}>
            {!!bottle.vintage && <Text style={styles.vintage}>{bottle.vintage}</Text>}
            <View style={styles.type}>
              <WineTypeBadge type={bottle.type} size="regular" />
            </View>
          </View>
          <Text accessibilityRole="header" style={styles.name}>{title}</Text>
          {!!origin && <Text style={styles.origin}>{origin}</Text>}
          {!!regionLabel && (
            <View style={styles.region}>
              <Text style={styles.regionLabel}>{regionLabel}</Text>
            </View>
          )}
        </View>

        {(stock || price != null || bottle.archived) && (
          <DetailSection title={bottle.archived ? "Archives" : "En cave"}>
            <View style={styles.stats}>
              {stock && <DetailValue label="Stock" value={stock} />}
              {price != null && <DetailValue label="Prix par bouteille" value={priceFormat.format(price)} />}
            </View>
          </DetailSection>
        )}

        {(bottle.score != null || !!notes) && (
          <DetailSection title="Dégustation">
            {bottle.score != null && <Text style={styles.value}>{bottle.score} / 100</Text>}
            {!!notes && (
              <View style={styles.tastingNote}>
                <View style={styles.noteRule} />
                <Text style={styles.noteText}>{notes}</Text>
              </View>
            )}
          </DetailSection>
        )}

        <Button onPress={() => navigation.navigate(BottlePages.BottleEdit, { id: bottleId })}>
          Modifier
        </Button>
        <Pressable accessibilityRole="button" onPress={deleteBottleHandler} style={styles.deleteButton}>
          <Text style={styles.actionText}>Supprimer</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
        <Pressable
          accessibilityRole="button"
          disabled={deleteBottle.isPending}
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <Image source={require("../assets/bottle-detail-back.png")} style={styles.backIcon} />
          <Text style={styles.backLabel}>Retour</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.headerTitle}>Fiche bouteille</Text>
      </SafeAreaView>
      <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
        {content}
      </SafeAreaView>
    </View>
  );
}

export default BottleDetail;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 24, paddingVertical: 20, gap: 8, backgroundColor: colors.ink },
  headerTitle: { fontFamily: "PlayfairDisplay", fontSize: 25, color: "#FFFFFF" },
  back: { alignSelf: "flex-start", minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  backIcon: { width: 18, height: 18 },
  backLabel: { color: colors.bgAlt, fontFamily: "DMSansMedium", fontSize: 15 },
  scroll: { flex: 1 },
  content: { alignSelf: "center", width: "100%", maxWidth: 600, padding: 20, gap: 16 },
  panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16 },
  identity: { padding: 20, gap: 12 },
  identityRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  type: { marginLeft: "auto" },
  vintage: { color: colors.gold, fontFamily: "PlayfairDisplay", fontSize: 25 },
  name: { color: colors.ink, fontFamily: "PlayfairDisplay", fontSize: 30 },
  origin: { color: colors.ink, fontFamily: "CormorantGaramond", fontSize: 19 },
  region: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  regionLabel: { color: colors.inkMid, fontFamily: "DMSans", fontSize: 14 },
  section: { padding: 16, gap: 12 },
  sectionTitle: { color: colors.ink, fontFamily: "PlayfairDisplay", fontSize: 20 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  stat: { flexGrow: 1, flexBasis: 128, gap: 4 },
  label: { color: colors.inkMid, fontFamily: "DMSansMedium", fontSize: 12 },
  value: { color: colors.ink, fontFamily: "DMSansMedium", fontSize: 18 },
  tastingNote: {
    flexDirection: "row", paddingHorizontal: 14, paddingVertical: 12, gap: 12,
    borderWidth: 1, borderColor: colors.border, borderRadius: 12,
  },
  noteRule: { width: 2, borderRadius: 1, backgroundColor: colors.terracotta },
  noteText: { flex: 1, color: colors.ink, fontFamily: "CormorantGaramond", fontSize: 18 },
  deleteButton: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  actionText: { color: colors.inkMid, fontFamily: "DMSansMedium", fontSize: 14 },
});
