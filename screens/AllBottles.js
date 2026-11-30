import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import BottlesOutput from "../components/BottleOutput";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { useBottlesService } from "../api/apiState";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;

function AllBottles({ route, navigation }) {
  const wineType = route.params?.wineType;
  const archived = route.params?.archived ?? false;
  const { getAllBottles } = useBottlesService(undefined, archived);
  const bottles = getAllBottles.data ?? [];
  const visibleBottles = wineType ? bottles.filter((bottle) => bottle.type === wineType) : bottles;
  const count = visibleBottles.length;
  const emptyMessage = wineType
    ? "Aucune bouteille de ce type dans la cave."
    : archived ? "Aucune bouteille archivée." : "Aucune bouteille dans la cave.";

  let content = (
    <BottlesOutput
      bottles={visibleBottles}
      fallbackText={emptyMessage}
      countLabel={`${count} ${count === 1 ? "vin" : "vins"}`}
    />
  );
  if (getAllBottles.isLoading) {
    content = <LoadingOverlay />;
  } else if (getAllBottles.isError) {
    content = <ErrorOverlay message={getAllBottles.error?.message} onConfirm={() => getAllBottles.refetch()} />;
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.header}>
        <Text style={styles.brand}>Vinothèque</Text>
        <Text accessibilityRole="header" style={styles.title}>{archived ? "Archives" : "Ma cave"}</Text>
      </SafeAreaView>
      <SafeAreaView edges={["left", "right"]} style={styles.screen}>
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
  header: { backgroundColor: colors.ink, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 20, gap: 8 },
  brand: { color: colors.bgAlt, fontFamily: "CormorantGaramond", fontSize: 25 },
  title: { color: "#FFFFFF", fontFamily: "PlayfairDisplay", fontSize: 25 },
  filter: { paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 },
  filterLabel: { color: colors.ink, fontFamily: "DMSansMedium" },
  clear: { color: colors.terracotta, fontFamily: "DMSans", paddingVertical: 14 },
});
