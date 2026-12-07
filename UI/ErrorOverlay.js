import { StyleSheet, Text, View } from "react-native";
import Button from "./Button";
import { GlobalStyles } from "../constants/styles";

function ErrorOverlay({ message, onConfirm, confirmLabel = "OK" }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Une erreur est survenue</Text>
      <Text style={styles.text}>{message}</Text>
      <Button onPress={onConfirm}>{confirmLabel}</Button>
    </View>
  );
}

export default ErrorOverlay;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: GlobalStyles.colors.bg,
  },
  text: {
    textAlign: "center",
    marginBottom: 8,
    color: GlobalStyles.colors.inkMid,
  },
  title: {
    fontSize: 20,
    fontFamily: "PlayfairDisplay",
    textAlign: "center",
    color: GlobalStyles.colors.ink,
  },
});
