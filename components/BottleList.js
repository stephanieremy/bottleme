import { FlatList, StyleSheet } from "react-native";
import { WineCard } from "./WineCard";
import { useNavigation } from "@react-navigation/native";
import { BottlePages } from "../constants/bottlePages";

function BottlesList({ bottles, emptyMessage, refreshing, onRefresh }) {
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
      contentContainerStyle={bottles?.length ? styles.content : styles.empty}
      ListEmptyComponent={emptyMessage}
      onRefresh={onRefresh}
      refreshing={refreshing}
      alwaysBounceVertical={Boolean(onRefresh)}
    />
  );
}

export default BottlesList;

const styles = StyleSheet.create({
  content: { width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20, gap: 16 },
  empty: { flexGrow: 1 },
});
