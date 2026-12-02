import { useEffect, useRef, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { estimateAging, type AgingEstimate, type AgingIdentity } from "../api/agingEstimateApi";
import { GlobalStyles } from "../constants/styles";
import Button from "../UI/Button";
import Input from "../UI/Input";

type Props = {
  bottle: AgingIdentity;
  value: string;
  suggestion?: AgingEstimate | null;
  onChange: (value: string, suggestion?: AgingEstimate) => void;
  error?: string;
};

type Status = "idle" | "loading" | "unavailable" | "error";

export default function AgingDurationField({ bottle, value, suggestion, onChange, error }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  async function estimate() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      const result = await estimateAging(bottle, controller.signal);
      if (controller.signal.aborted) return;
      if (!result) {
        setStatus("unavailable");
        return;
      }
      onChange(String(result.agingYears), result);
      setStatus("idle");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text style={styles.label}>Période de garde (facultatif)</Text>
        <Button type="secondary" size="sm" onPress={estimate} disabled={status === "loading"}>
          {status === "loading" ? "Estimation…" : "Estimer"}
        </Button>
      </View>
      <Text style={styles.label}>En années à partir du millésime.</Text>
      {status === "idle" && suggestion && (
        <Text style={styles.feedback} accessibilityLiveRegion="polite">
          Estimation · {suggestion.agingYears} {suggestion.agingYears === 1 ? "an" : "ans"} ·{" "}
          <Text
            accessibilityRole="link"
            style={styles.link}
            onPress={() => {
              const { sourceUrl } = suggestion;
              if (sourceUrl.startsWith("https://")) void Linking.openURL(sourceUrl).catch(() => undefined);
            }}
          >
            {suggestion.sourceName}
          </Text>
        </Text>
      )}
      {status === "unavailable" && (
        <Text style={styles.label} accessibilityLiveRegion="polite">Aucune durée documentée pour cette cuvée et ce millésime.</Text>
      )}
      {status === "error" && (
        <Text style={styles.label} accessibilityRole="alert">Estimation indisponible. Réessaie ou saisis la durée.</Text>
      )}
      <Input
        label="Durée"
        suffix="ans"
        isValid={!error}
        errorText={error}
        inputProps={{
          accessibilityLabel: "Durée de garde en années",
          value,
          onChangeText: (next) => {
            request.current?.abort();
            request.current = null;
            setStatus("idle");
            onChange(next);
          },
          keyboardType: "number-pad",
          placeholder: "Ex. 3",
        }}
      />
    </View>
  );
}

const { colors } = GlobalStyles;
const styles = StyleSheet.create({
  section: { gap: 6 },
  heading: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { fontFamily: "DMSansMedium", fontSize: 13, color: colors.inkMid },
  feedback: { padding: 8, borderRadius: 8, backgroundColor: colors.sageMuted, color: colors.sageText, fontFamily: "DMSans", fontSize: 13 },
  link: { textDecorationLine: "underline" },
});
