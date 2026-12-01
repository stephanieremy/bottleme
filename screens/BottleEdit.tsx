import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import type { Bottle } from "../api/schema";
import { useBottlesService } from "../api/apiState";
import { bottleIdentity } from "../components/bottleDisplay";
import { BottlePages } from "../constants/bottlePages";
import { GlobalStyles } from "../constants/styles";
import AppHeader from "../UI/AppHeader";
import Button from "../UI/Button";
import ErrorOverlay from "../UI/ErrorOverlay";
import Input from "../UI/Input";
import LoadingOverlay from "../UI/LoadingOverlay";

const { colors } = GlobalStyles;
type EditProps = NativeStackScreenProps<RootStackParamList, typeof BottlePages.BottleEdit>;
type Tasting = { quantity: number; notes: string | null; cuvee?: string };

function TastingForm({ bottle, onCancel, onSave }: {
  bottle: Bottle;
  onCancel: () => void;
  onSave: (tasting: Tasting) => Promise<void>;
}) {
  const [quantity, setQuantity] = useState(bottle.quantity ?? (bottle.archived ? 0 : 1));
  const [notes, setNotes] = useState(bottle.notes ?? "");
  const [cuvee, setCuvee] = useState(bottle.cuvee ?? "");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const inFlight = useRef(false);
  const { title } = bottleIdentity(bottle);
  const subheading = [bottle.appellation?.trim(), bottle.vintage].filter(Boolean).join(" · ");

  async function save() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFailed(false);
    try {
      await onSave({
        quantity,
        notes: notes.trim() || null,
        cuvee: cuvee.trim() === (bottle.cuvee ?? "") ? undefined : cuvee.trim(),
      });
    } catch {
      setFailed(true);
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.recap}>
        <Text style={styles.recapName}>{title}</Text>
        {!!subheading && <Text style={styles.recapDetails}>{subheading}</Text>}
      </View>
      <Input
        label="Cuvée (facultatif)"
        inputProps={{ value: cuvee, onChangeText: setCuvee, placeholder: "Ex. Sarrazine", editable: !pending }}
      />
      <View style={styles.quantityRow}>
        <Text style={styles.label}>Quantité restante</Text>
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Réduire la quantité"
            accessibilityState={{ disabled: pending || quantity === 0 }}
            disabled={pending || quantity === 0}
            onPress={() => setQuantity((remaining) => Math.max(0, remaining - 1))}
            style={[styles.stepperButton, (pending || quantity === 0) && styles.disabled]}
          >
            <Text style={styles.controlLabel}>−</Text>
          </Pressable>
          <Text style={styles.stepperValue} accessibilityLiveRegion="polite">{quantity}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Augmenter la quantité"
            accessibilityState={{ disabled: pending }}
            disabled={pending}
            onPress={() => setQuantity((remaining) => Math.min(2147483647, remaining + 1))}
            style={[styles.stepperButton, pending && styles.disabled]}
          >
            <Text style={styles.controlLabel}>+</Text>
          </Pressable>
        </View>
      </View>
      {quantity === 0 && (
        <Text style={styles.archiveNotice} accessibilityLiveRegion="polite">
          Cette bouteille sera archivée à l’enregistrement.
        </Text>
      )}
      <Input
        label="Note de dégustation"
        inputProps={{ value: notes, onChangeText: setNotes, placeholder: "Ex. Belle robe, nez complexe…", multiline: true, editable: !pending }}
      />
      {failed && (
        <Text accessibilityRole="alert" style={styles.error}>Impossible d’enregistrer la dégustation. Réessaie.</Text>
      )}
      <View style={styles.actions}>
        <Button type="secondary" size="sm" disabled={pending} onPress={onCancel}>Annuler</Button>
        <Button size="sm" disabled={pending} onPress={save}>
          {pending ? "Enregistrement…" : "Enregistrer la dégustation"}
        </Button>
      </View>
    </ScrollView>
  );
}

export default function BottleEdit({ route, navigation }: EditProps) {
  const { id } = route.params;
  const { getBottle, updateTasting } = useBottlesService(id);
  const goBack = () => navigation.goBack();
  let content = null;
  if (getBottle.isLoading) {
    content = <LoadingOverlay />;
  } else if (getBottle.isError) {
    content = <ErrorOverlay message={getBottle.error?.message} onConfirm={() => getBottle.refetch()} />;
  } else if (getBottle.data) {
    content = (
      <TastingForm
        key={id}
        bottle={getBottle.data}
        onCancel={goBack}
        onSave={async (tasting) => {
          await updateTasting.mutateAsync({ id, ...tasting });
          goBack();
        }}
      />
    );
  }
  return (
    <View style={styles.screen}>
      <AppHeader title="Modifier la dégustation" onBack={updateTasting.isPending ? undefined : goBack} />
      <SafeAreaView edges={["left", "right", "bottom"]} style={styles.screen}>{content}</SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { width: "100%", maxWidth: 600, alignSelf: "center", padding: 20, gap: 14 },
  recap: { padding: 16, gap: 4, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  recapName: { fontFamily: "PlayfairDisplay", fontSize: 22, color: colors.ink },
  recapDetails: { fontFamily: "CormorantGaramond", fontSize: 17, color: colors.inkMid },
  quantityRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 },
  label: { fontFamily: "DMSansMedium", fontSize: 15, color: colors.ink },
  stepper: { flexDirection: "row", alignItems: "center", gap: 8 },
  stepperButton: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: colors.borderStrong, alignItems: "center", justifyContent: "center" },
  disabled: { opacity: 0.6 },
  controlLabel: { fontFamily: "DMSansMedium", color: colors.inkMid, fontSize: 17 },
  stepperValue: { fontFamily: "DMSansMedium", color: colors.ink, fontSize: 18, minWidth: 24, textAlign: "center" },
  archiveNotice: { fontFamily: "DMSans", fontSize: 14, color: colors.ink, backgroundColor: colors.bgAlt, padding: 14, borderRadius: 12 },
  error: { color: colors.error, fontFamily: "DMSans", fontSize: 13 },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 12 },
});
