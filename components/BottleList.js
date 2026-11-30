import { FlatList } from "react-native";
import { WineCard } from "./WineCard";
import { useNavigation } from "@react-navigation/native";
import { BottlePages } from "../constants/bottlePages";

function BottlesList({ bottles }) {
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
      contentContainerStyle={{ padding: 4, gap: 12 }}
    />
  );
}

export default BottlesList;
