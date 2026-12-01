import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;

type Option<T> = T | { label: string; value: T };

export default function Select<T extends string | number>({ label, value, options, onSelect, placeholder, error }: {
  label: string;
  value: T | null | undefined;
  options: readonly Option<T>[];
  onSelect: (value: T) => void;
  placeholder: string;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const getLabel = (item: Option<T>) => typeof item === "object" ? item.label : String(item);
  const getValue = (item: Option<T>) => typeof item === "object" ? item.value : item;
  const selected = options.find((item) => getValue(item) === value);
  const display = selected === undefined ? placeholder : getLabel(selected);

  return (
    <View style={styles.group}>
      <Text style={[styles.label, error && styles.error]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        accessibilityValue={{ text: display }}
        onPress={() => setOpen(true)}
        style={[styles.control, error && styles.invalid]}
      >
        <Text style={[styles.value, selected === undefined && styles.placeholder]}>{display}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Fermer la liste" onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
          <View style={styles.menu} accessibilityViewIsModal>
            <FlatList
              data={options}
              keyExtractor={(item) => String(getValue(item))}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: getValue(item) === value }}
                  style={styles.option}
                  onPress={() => {
                    onSelect(getValue(item));
                    setOpen(false);
                  }}
                >
                  <Text style={styles.value}>{getLabel(item)}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginBottom: 14, gap: 6 },
  label: { fontFamily: "DMSansMedium", fontSize: 13, color: colors.inkMid },
  control: { minHeight: 48, borderWidth: 1.5, borderColor: colors.borderStrong, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 12 },
  value: { flexShrink: 1, fontFamily: "DMSans", fontSize: 15, color: colors.ink },
  placeholder: { color: colors.inkLight },
  chevron: { marginLeft: "auto", color: colors.inkMid, fontSize: 24 },
  invalid: { borderColor: colors.error, backgroundColor: colors.errorMuted },
  error: { color: colors.error, fontFamily: "DMSans", fontSize: 13 },
  overlay: { flex: 1, backgroundColor: "rgba(30,26,20,0.5)", justifyContent: "center", padding: 24 },
  menu: { maxHeight: 300, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, overflow: "hidden" },
  option: { minHeight: 48, justifyContent: "center", paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
});
