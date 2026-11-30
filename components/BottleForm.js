import { StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import Select from "../UI/Select";
import { GlobalStyles } from "../constants/styles";
import { WINE_REGIONS } from "../constants/wineRegions";

const WINE_TYPES = Object.entries(WINE_TYPE_LABELS).map(([value, label]) => ({ value, label }));

const VINTAGE_OPTIONS = Array.from(
  { length: new Date().getFullYear() - 1900 + 1 },
  (_, i) => new Date().getFullYear() - i,
);

function BottleForm({ selectedBottle, onCancel, onSubmit, label }) {
  const [inputs, setInputs] = useState({
    name: selectedBottle?.name ?? "",
    cuvee: selectedBottle?.cuvee ?? "",
    appellation: selectedBottle?.appellation ?? "",
    customRegion: "",
    quantity: selectedBottle?.quantity?.toString() ?? "",
    price: selectedBottle?.price?.toString() ?? "",
    score: selectedBottle?.score?.toString() ?? "",
    notes: selectedBottle?.notes ?? "",
  });

  const [type, setType] = useState(selectedBottle?.type ?? null);
  const [vintage, setVintage] = useState(
    selectedBottle?.vintage?.toString() ?? null,
  );
  const [region, setRegion] = useState(selectedBottle?.region ?? null);
  const [errors, setErrors] = useState({});

  function inputChangeHandler(field, value) {
    setInputs((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: false }));
  }

  function regionSelectHandler(value) {
    setRegion(value);
    setErrors((current) => ({ ...current, region: false }));
    if (value !== "OTHER") {
      setInputs((current) => ({ ...current, customRegion: "" }));
    }
  }

  function submitBottle() {
    const newErrors = {
      name: inputs.name.trim().length === 0,
      appellation: inputs.appellation.trim().length === 0,
      type: !type,
      vintage: !vintage,
    };

    if (Object.values(newErrors).some(Boolean)) {
      setErrors(newErrors);
      return;
    }

    const parsedQuantity = inputs.quantity ? Number(inputs.quantity) : 1;

    onSubmit({
      name: inputs.name,
      cuvee: inputs.cuvee.trim() || null,
      appellation: inputs.appellation,
      region: region === "OTHER" ? "OTHER" : region,
      customRegion:
        region === "OTHER" ? inputs.customRegion.trim() || null : null,
      quantity: parsedQuantity,
      price: inputs.price ? parseFloat(inputs.price) : null,
      score: inputs.score ? parseInt(inputs.score) : null,
      notes: inputs.notes.trim().length > 0 ? inputs.notes.trim() : null,
      type,
      vintage: parseInt(vintage),
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.title}>Identité du vin</Text>

        <Select
          label="Type de vin"
          placeholder="Choisir un type"
          value={type}
          options={WINE_TYPES}
          onSelect={setType}
        />
        {errors.type && <Text style={styles.errorText}>Choisissez un type</Text>}

        <Select
          label="Millésime"
          placeholder="Choisir un millésime"
          value={vintage}
          options={VINTAGE_OPTIONS}
          onSelect={(val) => setVintage(val)}
        />
        {errors.vintage && (
          <Text style={styles.errorText}>Choisissez un millésime</Text>
        )}

        <Input
          label="Domaine ou producteur"
          isValid={!errors.name}
          errorText="Champ obligatoire"
          inputProps={{
            value: inputs.name,
            onChangeText: (val) => inputChangeHandler("name", val),
            placeholder: "ex: Château Margaux",
          }}
        />

        <Input
          label="Cuvée (facultatif)"
          inputProps={{
            value: inputs.cuvee,
            onChangeText: (value) => inputChangeHandler("cuvee", value),
            placeholder: "Ex. Sarrazine",
          }}
        />

        <Input
          label="Appellation"
          isValid={!errors.appellation}
          errorText="Champ obligatoire"
          inputProps={{
            value: inputs.appellation,
            onChangeText: (val) => inputChangeHandler("appellation", val),
            placeholder: "ex: Margaux, Bordeaux",
          }}
        />

        <Select
          label="Région"
          placeholder="Choisir une région"
          value={region}
          options={WINE_REGIONS}
          onSelect={regionSelectHandler}
        />

        {region === "OTHER" && (
          <Input
            label="Région personnalisée"
            inputProps={{
              value: inputs.customRegion,
              onChangeText: (val) => inputChangeHandler("customRegion", val),
              placeholder: "ex: Priorat",
            }}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.title}>Dans la cave</Text>
        <Input
          label="Quantité"
          inputProps={{
            value: inputs.quantity,
            onChangeText: (val) =>
              inputChangeHandler("quantity", val.replace(/[^0-9]/g, "")),
            keyboardType: "numeric",
            placeholder: "ex: 6",
          }}
        />

        <Input
          label="Prix / bouteille"
          inputProps={{
            value: inputs.price,
            onChangeText: (val) =>
              inputChangeHandler("price", val.replace(/[^0-9.]/g, "")),
            keyboardType: "numeric",
            placeholder: "ex: 380",
          }}
        />

        <Input
          label="Score"
          inputProps={{
            value: inputs.score,
            onChangeText: (val) =>
              inputChangeHandler("score", val.replace(/[^0-9]/g, "")),
            keyboardType: "numeric",
            placeholder: "ex: 97",
          }}
        />

        <Input
          label="Note de dégustation"
          inputProps={{
            value: inputs.notes,
            onChangeText: (val) => inputChangeHandler("notes", val),
            placeholder: "ex: Belle robe, nez complexe...",
            multiline: true,
          }}
        />

      </View>

      <View style={styles.buttonContainer}>
        <Button type="primary" onPress={submitBottle}>
          {label}
        </Button>
        <Button type="secondary" onPress={onCancel}>
          Annuler
        </Button>
      </View>
    </View>
  );
}

export default BottleForm;

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  section: {
    backgroundColor: GlobalStyles.colors.surface,
    borderColor: GlobalStyles.colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    paddingBottom: 2,
  },
  title: {
    fontFamily: "PlayfairDisplay",
    fontSize: 20,
    color: GlobalStyles.colors.ink,
    marginBottom: 16,
  },
  buttonContainer: {
    gap: 8,
  },
  errorText: {
    fontFamily: "DMSans",
    fontSize: 12,
    color: GlobalStyles.colors.error,
    marginTop: -12,
    marginBottom: 12,
  },
});
