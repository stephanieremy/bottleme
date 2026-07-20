import { StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import Input from "../UI/Input";
import Button from "../UI/Button";
import Select from "../UI/Select";
import { GlobalStyles } from "../constants/styles";

const WINE_TYPES = [
  { label: "Rouge", value: "RED" },
  { label: "Blanc", value: "WHITE" },
  { label: "Rosé", value: "PINK" },
  { label: "Champagne", value: "CHAMPAGNE" },
  { label: "Pétillant", value: "SPARKLING" },
  { label: "Liquoreux", value: "SWEET" },
];

const WINE_REGIONS = [
  { label: "Bordeaux Rive Gauche", value: "BORDEAUX_LEFT_BANK" },
  { label: "Bordeaux Rive Droite", value: "BORDEAUX_RIGHT_BANK" },
  { label: "Bordeaux Sauternes", value: "BORDEAUX_SAUTERNES" },
  { label: "Bourgogne Côte de Nuits", value: "BURGUNDY_COTE_DE_NUITS" },
  { label: "Bourgogne Côte de Beaune", value: "BURGUNDY_COTE_DE_BEAUNE" },
  { label: "Bourgogne Blanc", value: "BURGUNDY_WHITE" },
  { label: "Beaujolais", value: "BURGUNDY_BEAUJOLAIS" },
  { label: "Champagne", value: "CHAMPAGNE" },
  { label: "Alsace", value: "ALSACE" },
  { label: "Rhône Nord", value: "RHONE_NORTH" },
  { label: "Rhône Sud", value: "RHONE_SOUTH" },
  { label: "Loire Blanc", value: "LOIRE_WHITE" },
  { label: "Loire Rouge", value: "LOIRE_RED" },
  { label: "Languedoc-Roussillon", value: "LANGUEDOC_ROUSSILLON" },
  { label: "Jura", value: "JURA" },
  { label: "Rioja", value: "RIOJA" },
  { label: "Ribera del Duero", value: "RIBERA_DEL_DUERO" },
  { label: "Barolo", value: "BAROLO" },
  { label: "Barbaresco", value: "BARBARESCO" },
  { label: "Toscane", value: "TUSCANY" },
  { label: "Autre", value: "OTHER" },
];

const VINTAGE_OPTIONS = Array.from(
  { length: new Date().getFullYear() - 1900 + 1 },
  (_, i) => new Date().getFullYear() - i,
);

function BottleForm({ selectedBottle, onCancel, onSubmit, label }) {
  const [inputs, setInputs] = useState({
    name: selectedBottle?.name ?? "",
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

    const resolvedRegion =
      region === "OTHER" ? inputs.customRegion.trim() || null : region;

    const parsedQuantity = inputs.quantity ? parseInt(inputs.quantity) : null;

    onSubmit({
      name: inputs.name,
      appellation: inputs.appellation,
      region: region === "OTHER" ? "OTHER" : region,
      customRegion:
        region === "OTHER" ? inputs.customRegion.trim() || null : null,
      quantity: parsedQuantity,
      archived: parsedQuantity === 0,
      price: inputs.price ? parseFloat(inputs.price) : null,
      score: inputs.score ? parseInt(inputs.score) : null,
      notes: inputs.notes.trim().length > 0 ? inputs.notes.trim() : null,
      type,
      vintage: parseInt(vintage),
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Votre bouteille</Text>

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
        label="Nom du château"
        isValid={!errors.name}
        errorText="Champ obligatoire"
        inputProps={{
          value: inputs.name,
          onChangeText: (val) => inputChangeHandler("name", val),
          placeholder: "ex: Château Margaux",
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
        label="Notes"
        inputProps={{
          value: inputs.notes,
          onChangeText: (val) => inputChangeHandler("notes", val),
          placeholder: "ex: Belle robe, nez complexe...",
          multiline: true,
        }}
      />

      <View style={styles.buttonContainer}>
        <Button type="secondary" onPress={onCancel}>
          Annuler
        </Button>
        <Button type="primary" onPress={submitBottle}>
          {label}
        </Button>
      </View>
    </View>
  );
}

export default BottleForm;

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  title: {
    fontFamily: "PlayfairDisplay",
    fontSize: 24,
    color: GlobalStyles.colors.ink,
    marginBottom: 24,
    textAlign: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
  },
  errorText: {
    fontFamily: "DMSans",
    fontSize: 12,
    color: GlobalStyles.colors.error,
    marginTop: -12,
    marginBottom: 12,
  },
});
