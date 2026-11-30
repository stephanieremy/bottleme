import BottlesOutput from "../components/BottleOutput";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";
import { Pressable, Text, View } from "react-native";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { useBottlesService } from "../api/apiState";

function AllBottles({ route, navigation }) {
  const wineType = route.params?.wineType;
  const archived = route?.params?.archived ?? false;
  const { getAllBottles } = useBottlesService(undefined, archived);

  if (getAllBottles.isLoading) {
    return <LoadingOverlay />;
  }

  if (getAllBottles.isError) {
    return (
      <ErrorOverlay
        message={getAllBottles.error?.message}
        onConfirm={() => getAllBottles.refetch()}
      />
    );
  }

  const bottles = getAllBottles.data ?? [];
  const visibleBottles = wineType ? bottles.filter((bottle) => bottle.type === wineType) : bottles;
  const emptyMessage = wineType
    ? "Aucune bouteille de ce type dans la cave."
    : archived ? "Aucune bouteille archivée." : "Aucune bouteille dans la cave.";

  return (
    <View className="flex-1 bg-homeContent">
      {wineType && (
        <View className="flex-row items-center justify-between px-6 pt-4">
          <Text className="font-[DMSansMedium] text-ink">{WINE_TYPE_LABELS[wineType]}</Text>
          <Pressable accessibilityRole="button" onPress={() => navigation.setParams({ wineType: null })}>
            <Text className="font-[DMSans] text-terracotta">Voir tous les vins</Text>
          </Pressable>
        </View>
      )}
      <BottlesOutput bottles={visibleBottles} fallbackText={emptyMessage} />
    </View>
  );
}

export default AllBottles;
