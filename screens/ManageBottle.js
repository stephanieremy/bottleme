import { Alert, StyleSheet, ScrollView } from "react-native";
import { useLayoutEffect } from "react";
import { GlobalStyles } from "../constants/styles";
import BottleForm from "../components/BottleForm";
import LoadingOverlay from "../UI/LoadingOverlay";
import { useBottlesService } from "../api/apiState";

function ManageBottle({ navigation }) {
  const { createBottle } = useBottlesService();

  async function confirmBottle(bottle) {
    try {
      await createBottle.mutateAsync(bottle);
      navigation.goBack();
    } catch {
      Alert.alert("Impossible d’enregistrer la bouteille", "Réessaie.");
    }
  }

  useLayoutEffect(() => {
    navigation.setOptions({ title: "Ajouter une bouteille" });
  }, [navigation]);

  if (createBottle.isPending) return <LoadingOverlay />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.containerContent}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <BottleForm onCancel={() => navigation.goBack()} onSubmit={confirmBottle} label="Ajouter une bouteille" />
    </ScrollView>
  );
}

export default ManageBottle;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GlobalStyles.colors.bg,
  },
  containerContent: {
    padding: 24,
    flexGrow: 1,
  },
});
