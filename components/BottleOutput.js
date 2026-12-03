import { StyleSheet, Text, View } from "react-native";
import { GlobalStyles } from "../constants/styles";
import BottlesList from "./BottleList";

function BottlesOutput({ bottles, fallbackText, refreshing, onRefresh }) {
  const emptyMessage = <Text style={styles.infoText}>{fallbackText}</Text>;
  return (
    <View style={styles.container}>
      <BottlesList
        bottles={bottles}
        emptyMessage={emptyMessage}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

export default BottlesOutput;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.bg,
  },
  infoText: {
    color: GlobalStyles.colors.ink,
    fontSize: 16,
    textAlign: "center",
    marginTop: 32,
  },
});
