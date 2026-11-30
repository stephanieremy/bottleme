import { StyleSheet, Text, View } from "react-native";
import { GlobalStyles } from "../constants/styles";
import BottlesList from "./BottleList";

function BottlesOutput({ bottles, fallbackText, countLabel }) {
  let content = <Text style={styles.infoText}>{fallbackText}</Text>;
  if (bottles?.length > 0) {
    content = <BottlesList bottles={bottles} countLabel={countLabel} />;
  }
  return <View style={styles.container}>{content}</View>;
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
