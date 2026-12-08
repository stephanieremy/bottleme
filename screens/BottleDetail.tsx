import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRef, useState, type ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useBottlesService } from "../api/apiState";
import { useBottleScreenRefresh } from "../api/useBottleScreenRefresh";
import { GlobalStyles } from "../constants/styles";
import { BottlePages } from "../constants/bottlePages";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import { WineTypeBadge } from "../UI/WineTypeBadge";
import { WINE_REGION_LABELS } from "../constants/wineRegions";
import { bottleIdentity, bottleStock } from "../components/bottleDisplay";
import { getMatureYear } from "../components/wineMaturity";
import AppHeader from "../UI/AppHeader";
import Button from "../UI/Button";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { tastingNotesFont } from "../UI/TastingNotesInput";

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
  const [confirming, setConfirming] = useState(false);
  const deleting = useRef(false);
  const { getBottle, deleteBottle } = useBottlesService(bottleId);
  useBottleScreenRefresh(getBottle.refetch);

  async function deleteBottleHandler() {
    if (deleting.current) return;
    deleting.current = true;
    setConfirming(false);
    try {
      await deleteBottle.mutateAsync(bottleId);
      navigation.goBack();
    } catch {
      setError("Cette bouteille n’a pas pu être supprimée.");
    } finally {
      deleting.current = false;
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
    const { price, agingYears } = bottle;
    const isReadyToDrink = getMatureYear(bottle) != null;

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
          {isReadyToDrink && <Text style={styles.maturityBadge}>Prêt à boire</Text>}
          {!!origin && <Text style={styles.origin}>{origin}</Text>}
          {!!regionLabel && (
            <View style={styles.region}>
              <Text style={styles.regionLabel}>{regionLabel}</Text>
            </View>
          )}
        </View>

        {(stock || price != null || agingYears != null || bottle.archived) && (
          <DetailSection title={bottle.archived ? "Archives" : "En cave"}>
            <View style={styles.stats}>
              {stock && <DetailValue label="Stock" value={stock} />}
              {price != null && <DetailValue label="Prix par bouteille" value={priceFormat.format(price)} />}
              {agingYears != null && <DetailValue label="Durée de garde" value={`${agingYears} ${agingYears === 1 ? "an" : "ans"}`} />}
            </View>
          </DetailSection>
        )}

        {!!notes && (
          <DetailSection title="Dégustation">
            <View style={styles.tastingNote}>
              <View style={styles.noteRule} />
              <Text style={styles.noteText}>{notes}</Text>
            </View>
          </DetailSection>
        )}

        <View style={styles.actions}>
          <Button type="secondary" onPress={() => setConfirming(true)}>Supprimer</Button>
          <Button onPress={() => navigation.navigate(BottlePages.BottleEdit, { id: bottleId })}>
            Modifier
          </Button>
        </View>

        <Modal visible={confirming} transparent animationType="fade" onRequestClose={() => setConfirming(false)}>
          <View style={styles.modalBackdrop}>
            <View accessibilityViewIsModal style={[styles.panel, styles.modal]}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Supprimer cette bouteille ?</Text>
              <Text style={styles.regionLabel}>« {title} » sera supprimée définitivement de la vinothèque.</Text>
              <View style={styles.actions}>
                <Button type="secondary" size="sm" onPress={() => setConfirming(false)}>Annuler</Button>
                <Button type="danger" size="sm" onPress={deleteBottleHandler}>Supprimer définitivement</Button>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    );
  }

  return (
    <View style={styles.screen}>
      <AppHeader title="Fiche bouteille" onBack={deleteBottle.isPending ? undefined : () => navigation.goBack()} />
      <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>
        {content}
      </SafeAreaView>
    </View>
  );
}

export default BottleDetail;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { alignSelf: "center", width: "100%", maxWidth: 600, padding: 20, gap: 16 },
  panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16 },
  identity: { padding: 20, gap: 12 },
  identityRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 },
  type: { marginLeft: "auto" },
  vintage: { color: colors.goldText, fontFamily: "PlayfairDisplay", fontSize: 25 },
  name: { color: colors.ink, fontFamily: "PlayfairDisplay", fontSize: 30 },
  maturityBadge: {
    alignSelf: "flex-start", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: colors.sageMuted, color: colors.sageText, fontFamily: "DMSansMedium", fontSize: 14,
  },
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
    borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 12,
  },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 12 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(30,26,20,0.5)", justifyContent: "center", padding: 20 },
  modal: { width: "100%", maxWidth: 460, alignSelf: "center", padding: 20, gap: 16 },
  noteRule: { width: 2, borderRadius: 1, backgroundColor: colors.terracotta },
  noteText: { flex: 1, color: colors.ink, fontFamily: tastingNotesFont, fontSize: 18, lineHeight: 26 },
});
