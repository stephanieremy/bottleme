import { Fragment, useCallback, useState } from "react";
import { BackHandler, Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Input from "../UI/Input";
import Button from "../UI/Button";
import { WineTypeBadge, WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import Select from "../UI/Select";
import { GlobalStyles } from "../constants/styles";
import { WINE_REGIONS, WINE_REGION_LABELS } from "../constants/wineRegions";

const { colors } = GlobalStyles;
const STEPS = ["Identité", "Cave", "Notes"];
const WINE_TYPES = ["RED", "WHITE", "PINK", "SPARKLING", "CHAMPAGNE", "SWEET"];
const CURRENT_YEAR = new Date().getFullYear();
const VINTAGE_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1900 + 1 },
  (_, index) => CURRENT_YEAR - index,
);
const PRICE_FORMAT = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 20 });
const NO_REGION = "NONE";
const REGION_OPTIONS = [{ value: NO_REGION, label: "Aucune région" }, ...WINE_REGIONS];
const MAX_QUANTITY = 2147483647;

function StepIndicator({ step }) {
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Étape ${step + 1} sur ${STEPS.length}, ${STEPS[step]}`}
      style={styles.stepIndicator}
    >
      {STEPS.map((label, index) => (
        <Fragment key={label}>
          {index > 0 && (
            <View style={[styles.stepLine, index <= step && styles.completeLine]} />
          )}
          <View style={styles.stepItem}>
            <View style={[
              styles.stepDot,
              index < step && styles.completeDot,
              index === step && styles.currentDot,
            ]}>
              <Text style={[styles.stepNumber, index <= step && styles.activeStepNumber]}>
                {index + 1}
              </Text>
            </View>
            <Text style={styles.fieldLabel}>{label}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

function BottleSummary({ bottle, showCellar }) {
  const regionLabel = bottle.region === "OTHER"
    ? bottle.customRegion || "Autre"
    : WINE_REGION_LABELS[bottle.region];

  return (
    <View style={styles.summary}>
      <Text style={styles.fieldLabel}>Récapitulatif</Text>
      <View style={styles.summaryHeader}>
        <View style={styles.summaryIdentity}>
          <Text style={styles.summaryName}>{bottle.cuvee || bottle.name}</Text>
          <Text style={styles.summarySubtitle}>
            {[bottle.cuvee && bottle.name, bottle.appellation].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <Text style={styles.summaryVintage}>{bottle.vintage}</Text>
      </View>
      <View style={styles.summaryTags}>
        <WineTypeBadge type={bottle.type} />
        {showCellar && regionLabel && <Text style={styles.regionTag}>{regionLabel}</Text>}
        {showCellar && (
          <Text style={styles.quantityTag}>
            {bottle.quantity} {bottle.quantity === 1 ? "bouteille" : "bouteilles"}
          </Text>
        )}
        {showCellar && bottle.price !== null && (
          <Text style={styles.priceTag}>{PRICE_FORMAT.format(bottle.price)} / bouteille</Text>
        )}
      </View>
    </View>
  );
}

function BottleForm({ onCancel, onSubmit, onStepChange, isSubmitting, saveError }) {
  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState({
    name: "",
    cuvee: "",
    appellation: "",
    customRegion: "",
    quantity: "",
    price: "",
    score: "",
    notes: "",
  });
  const [type, setType] = useState(null);
  const [vintage, setVintage] = useState(null);
  const [region, setRegion] = useState(null);
  const [errors, setErrors] = useState({});

  const bottle = {
    name: inputs.name.trim(),
    cuvee: inputs.cuvee.trim() || null,
    appellation: inputs.appellation.trim(),
    region,
    customRegion: region === "OTHER" ? inputs.customRegion.trim() || null : null,
    quantity: inputs.quantity ? Number(inputs.quantity) : 1,
    price: inputs.price ? Number(inputs.price.replace(",", ".")) : null,
    score: inputs.score ? Number(inputs.score) : null,
    notes: inputs.notes.trim() || null,
    type,
    vintage,
  };

  function clearError(field) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateInput(field, value) {
    setInputs((current) => ({ ...current, [field]: value }));
    clearError(field);
  }

  function fieldProps(field, inputProps) {
    return {
      isValid: !errors[field],
      errorText: errors[field],
      inputProps: {
        value: inputs[field],
        onChangeText: (value) => updateInput(field, value),
        editable: !isSubmitting,
        ...inputProps,
      },
    };
  }

  const goToStep = useCallback((nextStep) => {
    Keyboard.dismiss();
    setErrors({});
    setStep(nextStep);
    onStepChange();
  }, [onStepChange]);

  useFocusEffect(useCallback(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (isSubmitting) return true;
      if (step === 0) return false;
      goToStep(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [goToStep, isSubmitting, step]));

  function goBack() {
    if (step === 0) {
      Keyboard.dismiss();
      onCancel();
    } else {
      goToStep(step - 1);
    }
  }

  function goForward() {
    const nextErrors = {};
    if (step === 0) {
      if (!type) nextErrors.type = "Choisis un type de vin.";
      if (!vintage) nextErrors.vintage = "Choisis un millésime.";
      if (!bottle.name) nextErrors.name = "Indique le domaine ou le producteur.";
      if (!bottle.appellation) nextErrors.appellation = "Indique l’appellation.";
    } else if (step === 1) {
      if (!/^[0-9]*$/.test(inputs.quantity) || bottle.quantity < 1 || bottle.quantity > MAX_QUANTITY) {
        nextErrors.quantity = "Saisis un nombre entier positif.";
      }
      if (inputs.price && (!/^\d+(?:[.,]\d+)?$/.test(inputs.price) || !Number.isFinite(bottle.price))) {
        nextErrors.price = "Saisis un prix valide, par exemple 55,50.";
      }
    } else if (bottle.score !== null && (!/^\d+$/.test(inputs.score) || bottle.score > 100)) {
      nextErrors.score = "Saisis un score entier entre 0 et 100.";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
    } else if (step < STEPS.length - 1) {
      goToStep(step + 1);
    } else {
      Keyboard.dismiss();
      onSubmit(bottle);
    }
  }

  return (
    <View style={styles.form}>
      <StepIndicator step={step} />

      {step > 0 && <BottleSummary bottle={bottle} showCellar={step === 2} />}

      {step === 0 && (
        <View>
          <Text style={styles.fieldLabel}>Type de vin</Text>
          <View style={styles.typeOptions}>
            {WINE_TYPES.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityLabel={WINE_TYPE_LABELS[value]}
                accessibilityState={{ checked: type === value }}
                onPress={() => {
                  setType(value);
                  clearError("type");
                }}
                style={[styles.typeOption, type === value && styles.selectedType]}
              >
                <WineTypeBadge type={value} />
              </Pressable>
            ))}
          </View>
          {errors.type && <Text style={styles.errorText}>{errors.type}</Text>}
          <Select
            label="Millésime"
            placeholder="Choisir un millésime"
            options={VINTAGE_OPTIONS}
            value={vintage}
            onSelect={(value) => {
              setVintage(value);
              clearError("vintage");
            }}
          />
          {errors.vintage && <Text style={styles.errorText}>{errors.vintage}</Text>}
          <Input
            label="Domaine ou producteur"
            {...fieldProps("name", { placeholder: "Ex. Château Margaux" })}
          />
          <Input
            label="Cuvée (facultatif)"
            {...fieldProps("cuvee", { placeholder: "Ex. Sarrazine" })}
          />
          <Input
            label="Appellation"
            {...fieldProps("appellation", { placeholder: "Ex. Margaux" })}
          />
        </View>
      )}

      {step === 1 && (
        <View>
          <Select
            label="Région (facultatif)"
            placeholder="Choisir une région"
            options={REGION_OPTIONS}
            value={region ?? undefined}
            onSelect={(value) => setRegion(value === NO_REGION ? null : value)}
          />
          {region === "OTHER" && (
            <Input
              label="Région personnalisée"
              {...fieldProps("customRegion", { placeholder: "Ex. Priorat" })}
            />
          )}
          <Input
            label="Quantité"
            {...fieldProps("quantity", { keyboardType: "number-pad", placeholder: "1" })}
          />
          <Input
            label="Prix par bouteille (facultatif)"
            {...fieldProps("price", { keyboardType: "decimal-pad", placeholder: "Ex. 55,50" })}
          />
        </View>
      )}

      {step === 2 && (
        <View>
          <Input
            label="Score sur 100 (facultatif)"
            {...fieldProps("score", { keyboardType: "number-pad", placeholder: "Ex. 87" })}
          />
          <Input
            label="Note de dégustation (facultatif)"
            {...fieldProps("notes", {
              placeholder: "Ex. Belle robe, nez complexe…",
              multiline: true,
            })}
          />
        </View>
      )}

      {step === 2 && saveError && (
        <Text accessibilityRole="alert" style={styles.errorText}>
          Impossible d’enregistrer la bouteille. Réessaie.
        </Text>
      )}

      <View style={styles.actions}>
        <Button type="secondary" size="sm" onPress={goBack} disabled={isSubmitting}>
          {step === 0 ? "Annuler" : "Retour"}
        </Button>
        <View style={styles.nextAction}>
          <Button
            type={step === 2 ? "sage" : "primary"}
            size="sm"
            onPress={goForward}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Enregistrement…" : step === 2 ? "Ajouter ma bouteille" : "Suivant"}
          </Button>
        </View>
      </View>
    </View>
  );
}

export default BottleForm;

const tagStyle = {
  borderRadius: 20,
  overflow: "hidden",
  paddingHorizontal: 10,
  paddingVertical: 4,
  fontFamily: "DMSansMedium",
  fontSize: 11,
};

const styles = StyleSheet.create({
  form: { gap: 24 },
  stepIndicator: { flexDirection: "row", justifyContent: "center", marginBottom: 12 },
  stepItem: { alignItems: "center", gap: 6, width: 66 },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumber: { fontFamily: "DMSansMedium", color: colors.inkMid, fontSize: 12 },
  activeStepNumber: { color: "#FFFFFF" },
  currentDot: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
  completeDot: { backgroundColor: colors.sage, borderColor: colors.sage },
  stepLine: { flex: 1, height: 1, marginTop: 14, backgroundColor: colors.border },
  completeLine: { backgroundColor: colors.sage },
  fieldLabel: {
    fontFamily: "DMSansMedium",
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.inkMid,
  },
  typeOptions: { flexDirection: "row", flexWrap: "wrap", columnGap: 4, marginVertical: 6 },
  typeOption: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 3,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "transparent",
  },
  selectedType: { borderColor: colors.ink },
  summary: {
    gap: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgAlt,
  },
  summaryHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  summaryIdentity: { flex: 1, gap: 2 },
  summaryName: { fontFamily: "PlayfairDisplay", color: colors.ink, fontSize: 17 },
  summarySubtitle: { fontFamily: "CormorantGaramond", color: colors.ink, fontSize: 15 },
  summaryVintage: { fontFamily: "PlayfairDisplay", color: colors.gold, fontSize: 24 },
  summaryTags: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  regionTag: { ...tagStyle, backgroundColor: colors.indigoMuted, color: colors.indigo },
  quantityTag: { ...tagStyle, backgroundColor: colors.sageMuted, color: colors.ink },
  priceTag: { ...tagStyle, backgroundColor: colors.goldMuted, color: colors.ink },
  errorText: { fontFamily: "DMSans", fontSize: 12, color: colors.error, marginBottom: 12 },
  actions: { flexDirection: "row", alignItems: "stretch", gap: 12 },
  nextAction: { flex: 1 },
});
