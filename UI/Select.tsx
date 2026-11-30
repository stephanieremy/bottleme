import { useState } from "react";
import { View, Text, Pressable, Modal, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GlobalStyles } from "../constants/styles";

function Select({ label, value, options, onSelect, placeholder }) {
  const [open, setOpen] = useState(false);

  // Gère les deux cas : objets { label, value } ou simples valeurs
  const getLabel = (item) => (item?.label ? item.label : item?.toString());
  const getValue = (item) => (item?.value ? item.value : item);

  // Affiche le label correspondant à la valeur sélectionnée
  const displayValue = options
    .map(getLabel)
    .find((_, i) => getValue(options[i]) === value);

  return (
    <View className="mb-4">
      {label && (
        <Text className="font-[DMSans] text-[0.6875rem] font-medium uppercase tracking-[0.0625rem] mb-2 text-inkMid">
          {label}
        </Text>
      )}

      <Pressable
        className="bg-surface border-[0.09375rem] border-border rounded-xl py-3 px-4 flex-row justify-between items-center"
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: displayValue ?? placeholder }}
        onPress={() => setOpen(true)}
      >
        <Text
          className={`font-[DMSans] text-[0.9375rem] ${displayValue ? "text-ink" : "text-inkMid"}`}
        >
          {displayValue ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={GlobalStyles.colors.terracotta} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 bg-ink/40 justify-center p-6"
          onPress={() => setOpen(false)}
        >
          <View className="bg-surface rounded-2xl border border-border max-h-[18.75rem] overflow-hidden">
            <FlatList
              data={options}
              keyExtractor={(item) => getValue(item).toString()}
              renderItem={({ item }) => (
                <Pressable
                  className="py-3.5 px-5 border-b border-bgAlt"
                  onPress={() => {
                    onSelect(getValue(item));
                    setOpen(false);
                  }}
                >
                  <Text className="font-[DMSans] text-[0.9375rem] text-ink">
                    {getLabel(item)}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

export default Select;
