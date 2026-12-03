import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "../UI/AppHeader";
import Button from "../UI/Button";
import { BottlePages } from "../constants/bottlePages";
import BottlesOutput from "../components/BottleOutput";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { useBottlesService } from "../api/apiState";
import { useBottleScreenRefresh } from "../api/useBottleScreenRefresh";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;

function AllBottles({ route, navigation }) {
  const wineType = route.params?.wineType;
  const archived = route.params?.archived ?? false;
  const { getAllBottles } = useBottlesService(undefined, archived);
  const refresh = useBottleScreenRefresh(getAllBottles.refetch);
  const bottles = getAllBottles.data ?? [];
  const visibleBottles = wineType ? bottles.filter((bottle) => bottle.type === wineType) : bottles;
  const count = visibleBottles.length;
  const emptyMessage = wineType
    ? "Aucune bouteille de ce type dans la cave."
    : archived ? "Aucune bouteille archivée." : "Aucune bouteille dans la cave.";

  const countLabel = archived
    ? `${count} ${count === 1 ? "vin archivé" : "vins archivés"}`
    : `${count} ${count === 1 ? "vin" : "vins"}`;

  let content = (
    <BottlesOutput
      bottles={visibleBottles}
      fallbackText={emptyMessage}
      refreshing={getAllBottles.isRefetching}
      onRefresh={refresh}
    />
  );
  if (getAllBottles.isLoading) {
    content = <LoadingOverlay />;
  } else if (getAllBottles.isError) {
    content = <ErrorOverlay message={getAllBottles.error?.message} onConfirm={() => getAllBottles.refetch()} />;
  }

  return (
    <View style={styles.screen}>
      <AppHeader title={archived ? "Archives" : "Ma cave"} onBack={archived ? () => navigation.goBack() : undefined} />
      <SafeAreaView edges={archived ? ["left", "right", "bottom"] : ["left", "right"]} style={styles.screen}>
        <View style={styles.toolbar}>
          <Text style={styles.count}>{!getAllBottles.isLoading && !getAllBottles.isError ? countLabel : null}</Text>
          {!archived && (
            <Button type="secondary" size="sm" onPress={() => navigation.getParent()?.navigate(BottlePages.Archives, { archived: true })}>
              Archives
            </Button>
          )}
        </View>
        {wineType && (
          <View style={styles.filter}>
            <Text style={styles.filterLabel}>{WINE_TYPE_LABELS[wineType]}</Text>
            <Pressable accessibilityRole="button" onPress={() => navigation.setParams({ wineType: null })}>
              <Text style={styles.clear}>Voir tous les vins</Text>
            </Pressable>
          </View>
        )}
        {content}
      </SafeAreaView>
    </View>
  );
}

export default AllBottles;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  toolbar: { width: "100%", maxWidth: 600, alignSelf: "center", flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 20, paddingTop: 14 },
  count: { color: colors.inkMid, fontFamily: "DMSansMedium", fontSize: 14 },
  filter: { paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 },
  filterLabel: { color: colors.ink, fontFamily: "DMSansMedium" },
  clear: { color: colors.actionText, fontFamily: "DMSans", paddingVertical: 14 },
});
