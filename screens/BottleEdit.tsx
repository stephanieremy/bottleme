import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TextInput,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import { BottlePages } from "../constants/bottlePages";
import { useLayoutEffect, useState } from "react";
import { useBottlesService } from "../api/apiState";
import { GlobalStyles } from "../constants/styles";
import Button from "../UI/Button";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";

function BottleEdit({ route, navigation }: NativeStackScreenProps<RootStackParamList, typeof BottlePages.BottleEdit>) {
  const bottleId = route.params.id;
  const [error, setError] = useState<string | null>(null);
  const { getBottle, updateTasting } = useBottlesService(bottleId);

  const bottle = getBottle.data;
  const [quantity, setQuantity] = useState(0);
  const [notes, setNotes] = useState("");
  const [initialized, setInitialized] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: "Modifier la bouteille" });
  }, [navigation]);

  useLayoutEffect(() => {
    if (bottle && !initialized) {
      setQuantity(bottle.quantity ?? 1);
      setNotes(bottle.notes ?? "");
      setInitialized(true);
    }
  }, [bottle, initialized]);

  function decrement() {
    setQuantity((q) => Math.max(0, q - 1));
  }

  function increment() {
    setQuantity((q) => q + 1);
  }

  async function submitEdit() {
    if (!bottle) return;
    try {
      await updateTasting.mutateAsync({
        id: bottleId,
        quantity,
        notes: notes.trim().length > 0 ? notes.trim() : null,
      });
      navigation.goBack();
    } catch (e) {
      setError("Impossible d'enregistrer les modifications");
    }
  }

  if (getBottle.isLoading || updateTasting.isPending) {
    return <LoadingOverlay />;
  }

  if (error) {
    return <ErrorOverlay message={error} onConfirm={() => setError(null)} />;
  }

  if (getBottle.isError) {
    return <ErrorOverlay message="Impossible de charger la bouteille." onConfirm={() => getBottle.refetch()} />;
  }

  if (!bottle) return null;

  return (
    <View style={styles.container}>
      <View style={styles.recap}>
        <Text style={styles.recapName}>{bottle.name}</Text>
        <Text style={styles.recapDetails}>
          {bottle.appellation} · {bottle.vintage}
        </Text>
      </View>

      <Text style={styles.label}>Quantité restante</Text>
      <View style={styles.stepper}>
        <TouchableOpacity style={styles.stepperButton} onPress={decrement}>
          <Text style={styles.stepperSign}>−</Text>
        </TouchableOpacity>
        <Text style={styles.stepperValue}>{quantity}</Text>
        <TouchableOpacity style={styles.stepperButton} onPress={increment}>
          <Text style={styles.stepperSign}>+</Text>
        </TouchableOpacity>
      </View>

      {quantity === 0 && (
        <Text style={styles.warning}>
          Cette bouteille sera archivée automatiquement
        </Text>
      )}

      <Text style={[styles.label, { marginTop: 8 }]}>Note de dégustation</Text>
      <TextInput
        value={notes}
        onChangeText={setNotes}
        placeholder="ex: Belle robe, nez complexe..."
        multiline
        style={styles.notesInput}
      />

      <View style={styles.buttonContainer}>
        <Button type="secondary" onPress={() => navigation.goBack()}>
          Annuler
        </Button>
        <Button type="primary" onPress={submitEdit}>
          Valider
        </Button>
      </View>
    </View>
  );
}

export default BottleEdit;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GlobalStyles.colors.bg, padding: 24 },
  recap: {
    marginBottom: 28,
    padding: 16,
    backgroundColor: GlobalStyles.colors.primary500,
    borderRadius: 10,
  },
  recapName: {
    fontFamily: "PlayfairDisplay",
    fontSize: 18,
    color: GlobalStyles.colors.primary100,
  },
  recapDetails: {
    fontFamily: "DMSans",
    fontSize: 13,
    color: GlobalStyles.colors.primary100,
    marginTop: 4,
  },
  label: {
    fontFamily: "DMSansMedium",
    fontSize: 13,
    color: GlobalStyles.colors.ink,
    textAlign: "center",
    marginBottom: 12,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 28,
    marginBottom: 8,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperSign: {
    fontSize: 20,
    color: GlobalStyles.colors.primary500,
  },
  stepperValue: {
    fontFamily: "PlayfairDisplay",
    fontSize: 30,
    color: GlobalStyles.colors.ink,
    minWidth: 40,
    textAlign: "center",
  },
  warning: {
    fontFamily: "DMSans",
    fontSize: 12,
    color: GlobalStyles.colors.error,
    textAlign: "center",
    marginBottom: 16,
  },
  notesInput: {
    fontFamily: "CormorantGaramond",
    fontStyle: "italic",
    fontSize: 16,
    color: GlobalStyles.colors.ink,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: GlobalStyles.colors.border,
    borderRadius: 8,
    padding: 12,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 28,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
});
