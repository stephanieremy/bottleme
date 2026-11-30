import { FlatList, StyleSheet, Text } from "react-native";
import { WineCard } from "./WineCard";
import { useNavigation } from "@react-navigation/native";
import { GlobalStyles } from "../constants/styles";
import { BottlePages } from "../constants/bottlePages";

function BottlesList({ bottles, countLabel }) {
  const navigation = useNavigation();

  function renderBottleItem({ item }) {
    return (
      <WineCard
        bottle={item}
        onPress={() => navigation.navigate(BottlePages.BottleDetail, { id: item.id })}
      />
    );
  }

  return (
    <FlatList
      data={bottles}
      renderItem={renderBottleItem}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={countLabel ? <Text style={styles.count}>{countLabel}</Text> : null}
      contentContainerStyle={styles.content}
    />
  );
}

export default BottlesList;

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 600, alignSelf: "center", padding: 20, gap: 16 },
  count: { fontFamily: "DMSansMedium", fontSize: 14, color: GlobalStyles.colors.inkMid },
});
