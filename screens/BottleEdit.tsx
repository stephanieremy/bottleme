import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import { BottlePages } from "../constants/bottlePages";
import { useLayoutEffect, useState } from "react";
import { useBottlesService } from "../api/apiState";
import { GlobalStyles } from "../constants/styles";
import Button from "../UI/Button";
import Input from "../UI/Input";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";

type BottleEditProps = NativeStackScreenProps<
  RootStackParamList,
  typeof BottlePages.BottleEdit
>;

function BottleEdit({ route, navigation }: BottleEditProps) {
  const bottleId = route.params.id;
  const [error, setError] = useState<string | null>(null);
  const { getBottle, updateTasting } = useBottlesService(bottleId);

  const bottle = getBottle.data;
  const [quantity, setQuantity] = useState(0);
  const [notes, setNotes] = useState("");
  const [cuvee, setCuvee] = useState("");
  const [initialized, setInitialized] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: "Modifier la dégustation" });
  }, [navigation]);

  useLayoutEffect(() => {
    if (bottle && !initialized) {
      setQuantity(bottle.quantity ?? 1);
      setNotes(bottle.notes ?? "");
      setCuvee(bottle.cuvee ?? "");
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
        cuvee: cuvee.trim() === (bottle.cuvee ?? "") ? undefined : cuvee.trim(),
      });
      navigation.goBack();
    } catch (e) {
      setError("Impossible d'enregistrer les modifications");
    }
  }

  if (getBottle.isLoading || (getBottle.data && !initialized) || updateTasting.isPending) {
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.recap}>
        <Text style={styles.recapName}>{bottle.name}</Text>
        <Text style={styles.recapDetails}>
          {bottle.appellation} · {bottle.vintage}
        </Text>
      </View>

      <View style={styles.section}>
        <Input
          label="Cuvée (facultatif)"
          inputProps={{
            value: cuvee,
            onChangeText: setCuvee,
            placeholder: "Ex. Sarrazine",
          }}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.quantityRow}>
          <Text style={styles.label}>Quantité restante</Text>
          <View style={styles.stepper}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Réduire la quantité"
              disabled={quantity === 0}
              style={({ pressed }) => [
                styles.stepperButton,
                quantity === 0 && styles.disabledButton,
                pressed && styles.pressedButton,
              ]}
              onPress={decrement}
            >
              <Ionicons name="remove" size={20} color={GlobalStyles.colors.ink} />
            </Pressable>
            <Text
              style={styles.stepperValue}
              accessibilityLabel={`Quantité restante : ${quantity}`}
              accessibilityLiveRegion="polite"
            >
              {quantity}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Augmenter la quantité"
              style={({ pressed }) => [
                styles.stepperButton,
                pressed && styles.pressedButton,
              ]}
              onPress={increment}
            >
              <Ionicons name="add" size={20} color={GlobalStyles.colors.ink} />
            </Pressable>
          </View>
        </View>
        {quantity === 0 && (
          <View style={styles.archiveNotice}>
            <Ionicons name="archive-outline" size={18} color={GlobalStyles.colors.ink} />
            <Text style={styles.noticeText}>
              Cette bouteille sera archivée à l’enregistrement.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Input
          label="Note de dégustation"
          inputProps={{
            value: notes,
            onChangeText: setNotes,
            placeholder: "Ex. Belle robe, nez complexe…",
            multiline: true,
          }}
        />
      </View>

      <View style={styles.actions}>
        <Button type="primary" onPress={submitEdit}>
          Enregistrer la dégustation
        </Button>
        <Button type="secondary" onPress={() => navigation.goBack()}>
          Annuler
        </Button>
      </View>
    </ScrollView>
  );
}

export default BottleEdit;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GlobalStyles.colors.bg },
  content: { padding: 24, gap: 16 },
  recap: {
    padding: 20,
    backgroundColor: GlobalStyles.colors.headerBg,
    borderRadius: 16,
    gap: 4,
  },
  recapName: {
    fontFamily: "PlayfairDisplay",
    fontSize: 22,
    color: GlobalStyles.colors.surface,
  },
  recapDetails: {
    fontFamily: "DMSans",
    fontSize: 14,
    color: GlobalStyles.colors.border,
  },
  section: {
    backgroundColor: GlobalStyles.colors.surface,
    borderColor: GlobalStyles.colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },
  quantityRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  label: {
    fontFamily: "DMSansMedium",
    fontSize: 15,
    color: GlobalStyles.colors.ink,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: GlobalStyles.colors.borderStrong,
    backgroundColor: GlobalStyles.colors.bgAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: { opacity: 0.45 },
  pressedButton: { backgroundColor: GlobalStyles.colors.surfaceUp },
  stepperValue: {
    fontFamily: "PlayfairDisplay",
    fontSize: 22,
    color: GlobalStyles.colors.ink,
    minWidth: 28,
    textAlign: "center",
  },
  archiveNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: GlobalStyles.colors.goldMuted,
  },
  noticeText: {
    flex: 1,
    fontFamily: "DMSans",
    fontSize: 13,
    color: GlobalStyles.colors.ink,
  },
  actions: { gap: 8 },
});
