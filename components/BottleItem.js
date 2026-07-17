import { Pressable, StyleSheet, Text, View } from "react-native";
import { GlobalStyles } from "../constants/styles";
import { useNavigation } from "@react-navigation/native";
import { BottlePages } from "../constants/bottlePages";
import { WINE_REGION_LABELS } from "../constants/wineRegions";

const wineTypes = [
  { label: "Champagne", value: "CHAMPAGNE" },
  { label: "Vin rouge", value: "RED" },
  { label: "Vin blanc", value: "WHITE" },
  { label: "Vin rosé", value: "PINK" },
  { label: "Pétillant", value: "SPARKLING" },
  { label: "Liquoreux", value: "SWEET" },
];

function shortRegionLabel(region, customRegion, maxLength = 10) {
  if (!region) return null;
  const label =
    region === "OTHER" ? customRegion : WINE_REGION_LABELS[region] ?? region;
  if (!label) return null;
  return label.length > maxLength ? label.slice(0, maxLength) + "." : label;
}

function BottleItem({
  id,
  name,
  appellation,
  vintage,
  type,
  region,
  customRegion,
  quantity,
}) {
  const navigation = useNavigation();

  function handlePress() {
    navigation.navigate(BottlePages.ManageBottle, { id });
  }

  const regionLabel = shortRegionLabel(region, customRegion);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <View style={styles.container}>
        <View style={styles.info}>
          <Text style={[styles.text, styles.descriptionContainer]}>
            {appellation}
          </Text>
          <Text style={styles.text}>
            {wineTypes.find((t) => type === t.value)?.label}
          </Text>
          <View style={styles.pills}>
            {regionLabel && (
              <View style={styles.pill}>
                <Text style={styles.pillText}>{regionLabel}</Text>
              </View>
            )}
            {quantity != null && (
              <View style={[styles.pill, styles.pillQuantity]}>
                <Text style={styles.pillText}>{quantity} btl</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.vintageContainer}>
          <Text style={styles.vintageText}>{vintage}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default BottleItem;

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: GlobalStyles.colors.primary500,
    flexDirection: "row",
    justifyContent: "space-between",
    borderRadius: 6,
    elevation: 3,
    shadowRadius: 4,
    shadowColor: GlobalStyles.colors.gray500,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 4,
  },
  info: {
    flex: 1,
  },
  text: {
    color: GlobalStyles.colors.primary100,
  },
  descriptionContainer: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: "bold",
  },
  pills: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  pill: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillQuantity: {
    backgroundColor: "rgba(61,122,88,0.4)",
  },
  pillText: {
    color: GlobalStyles.colors.primary100,
    fontSize: 12,
  },
  vintageContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "white",
    borderRadius: 4,
    alignContent: "center",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 60,
  },
  vintageText: {
    color: GlobalStyles.colors.primary500,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
});
