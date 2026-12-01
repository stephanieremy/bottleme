import { Image, Pressable, StyleSheet, Text } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { SafeAreaView } from "react-native-safe-area-context";
import { BottlePages } from "../constants/bottlePages";
import { GlobalStyles } from "../constants/styles";

const { colors } = GlobalStyles;
const tabs = [
  { route: BottlePages.Accueil, label: "Accueil", icon: require("../assets/nav-home.png") },
  { route: BottlePages.Cave, label: "Cave", icon: require("../assets/nav-cellar.png") },
];

export default function BottleTabBar({ state, navigation, onAdd }: BottomTabBarProps & { onAdd: () => void }) {
  function renderTab(tab: typeof tabs[number]) {
    const route = state.routes.find(({ name }) => name === tab.route);
    if (!route) return null;
    const selected = state.routes[state.index].key === route.key;
    const color = selected ? colors.actionText : colors.inkMid;

    return (
      <Pressable
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        aria-selected={selected}
        onPress={() => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!selected && !event.defaultPrevented) navigation.navigate(route.name);
        }}
        style={styles.tab}
      >
        <Image source={tab.icon} style={styles.icon} tintColor={color} />
        <Text style={[styles.label, { color }]}>{tab.label}</Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView edges={["bottom", "left", "right"]} style={styles.bar}>
      {renderTab(tabs[0])}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ajouter une bouteille"
        onPress={onAdd}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}
      >
        <Image source={require("../assets/nav-add.png")} style={styles.addIcon} />
      </Pressable>
      {renderTab(tabs[1])}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: "#FFFFFF" },
  tab: { flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", gap: 2 },
  label: { fontFamily: "DMSansMedium", fontSize: 11, textAlign: "center" },
  icon: { width: 22, height: 22 },
  add: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.terracotta, justifyContent: "center", alignItems: "center" },
  addIcon: { width: 28, height: 28 },
  pressed: { opacity: 0.8 },
});
