import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useLayoutEffect, useState } from "react";
import { useBottlesService } from "../api/apiState";
import { GlobalStyles } from "../constants/styles";
import { BottlePages } from "../constants/bottlePages";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../App";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { WINE_REGION_LABELS } from "../constants/wineRegions";
import Button from "../UI/Button";
import LoadingOverlay from "../UI/LoadingOverlay";
import ErrorOverlay from "../UI/ErrorOverlay";

function DetailBlock({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value ?? "—"}</Text>
    </View>
  );
}

function BottleDetail({ route, navigation }: NativeStackScreenProps<RootStackParamList, typeof BottlePages.BottleDetail>) {
  const bottleId = route.params.id;
  const [error, setError] = useState<string | null>(null);
  const { getBottle, deleteBottle } = useBottlesService(bottleId);

  useLayoutEffect(() => {
    navigation.setOptions({ title: "Détail de la bouteille" });
  }, [navigation]);

  async function deleteBottleHandler() {
    try {
      await deleteBottle.mutateAsync(bottleId);
      navigation.goBack();
    } catch (e) {
      setError("Cette bouteille n'a pas pu être supprimée");
    }
  }

  if (getBottle.isLoading || deleteBottle.isPending) {
    return <LoadingOverlay />;
  }

  if (getBottle.isError) {
    return (
      <ErrorOverlay
        message={getBottle.error?.message}
        onConfirm={() => getBottle.refetch()}
      />
    );
  }

  if (error) {
    return <ErrorOverlay message={error} onConfirm={() => setError(null)} />;
  }

  const bottle = getBottle.data;
  if (!bottle) return null;

  const regionLabel =
    bottle.region === "OTHER"
      ? bottle.customRegion
      : WINE_REGION_LABELS[bottle.region ?? ""] ?? bottle.region;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{bottle.cuvee || bottle.name}</Text>
      <Text style={styles.appellation}>
        {bottle.cuvee ? `${bottle.name} · ${bottle.appellation}` : bottle.appellation}
      </Text>

      <View style={styles.row}>
        <DetailBlock label="Millésime" value={bottle.vintage} />
        <DetailBlock
          label="Type"
          value={WINE_TYPE_LABELS[bottle.type]}
        />
      </View>

      <View style={styles.row}>
        <DetailBlock label="Région" value={regionLabel} />
        <DetailBlock label="Score" value={bottle.score} />
      </View>

      <View style={styles.row}>
        <DetailBlock
          label="Quantité"
          value={bottle.quantity != null ? `${bottle.quantity} btl` : undefined}
        />
        <DetailBlock
          label="Prix"
          value={bottle.price != null ? `${bottle.price} CHF` : undefined}
        />
      </View>

      {bottle.notes ? (
        <View style={styles.notesContainer}>
          <Text style={styles.label}>Notes</Text>
          <Text style={styles.notesText}>{bottle.notes}</Text>
        </View>
      ) : null}

      {bottle.archived ? (
        <View style={styles.archivedBadge}>
          <Text style={styles.archivedText}>Bouteille archivée</Text>
        </View>
      ) : null}

      <View style={styles.buttonContainer}>
        <Button
          type="primary"
          onPress={() =>
            navigation.navigate(BottlePages.BottleEdit, { id: bottleId })
          }
        >
          Modifier
        </Button>
        <Button type="secondary" onPress={deleteBottleHandler}>
          Supprimer
        </Button>
      </View>
    </ScrollView>
  );
}

export default BottleDetail;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: GlobalStyles.colors.bg },
  content: { padding: 24, flexGrow: 1 },
  name: {
    fontFamily: "PlayfairDisplay",
    fontSize: 24,
    color: GlobalStyles.colors.ink,
    marginBottom: 4,
    textAlign: "center",
  },
  appellation: {
    fontFamily: "CormorantGaramond",
    fontStyle: "italic",
    fontSize: 16,
    color: GlobalStyles.colors.inkMid,
    marginBottom: 24,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  block: { flex: 1 },
  label: {
    fontFamily: "DMSansMedium",
    fontSize: 11,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: GlobalStyles.colors.inkMid,
    marginBottom: 4,
  },
  value: {
    fontFamily: "DMSans",
    fontSize: 16,
    color: GlobalStyles.colors.ink,
  },
  notesContainer: { marginTop: 8, marginBottom: 24 },
  notesText: {
    fontFamily: "CormorantGaramond",
    fontSize: 16,
    color: GlobalStyles.colors.ink,
    fontStyle: "italic",
    lineHeight: 22,
  },
  archivedBadge: {
    alignSelf: "center",
    backgroundColor: "rgba(196,82,42,0.15)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 16,
  },
  archivedText: {
    color: GlobalStyles.colors.terracotta,
    fontSize: 12,
    fontFamily: "DMSansMedium",
  },
  buttonContainer: {
    gap: 8,
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: GlobalStyles.colors.border,
  },
});
