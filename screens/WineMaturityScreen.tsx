import { useContext } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { RootStackParamList } from "../App";
import { useBottleScreenRefresh } from "../api/useBottleScreenRefresh";
import { WineMaturityContext } from "../components/WineMaturityProvider";
import { bottleStock } from "../components/bottleDisplay";
import { BottlePages } from "../constants/bottlePages";
import { GlobalStyles } from "../constants/styles";
import ErrorOverlay from "../UI/ErrorOverlay";
import LoadingOverlay from "../UI/LoadingOverlay";

const { colors } = GlobalStyles;

type ScreenProps = NativeStackScreenProps<RootStackParamList, typeof BottlePages.WineMaturity>;

export default function WineMaturityScreen({ navigation }: ScreenProps) {
  const data = useContext(WineMaturityContext);
  if (!data) throw new Error("WineMaturityScreen requires WineMaturityProvider");
  const { wines, error, isLoading, refetch } = data;
  const refresh = useBottleScreenRefresh(refetch);
  const isFocused = useIsFocused();
  const total = wines.length;
  const countLabel = total === 1 ? "1 vin prêt à boire" : `${total} vins prêts à boire`;

  let content = (
    <FlatList
      data={wines}
      keyExtractor={({ bottle }) => bottle.id}
      renderItem={({ item: { bottle, drinkFromYear, title } }) => {
        const stock = bottleStock(bottle);
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${title}, millésime ${bottle.vintage}, ${stock}, prêt depuis ${drinkFromYear}`}
            onPress={() => navigation.push(BottlePages.BottleDetail, { id: bottle.id })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.wine}>
              <Text style={styles.wineName}>{title}</Text>
              <Text style={styles.metadata}>
                {bottle.vintage} · {stock} · Prêt depuis {drinkFromYear}
              </Text>
            </View>
            <Image source={require("../assets/bottle-detail-back.png")} style={styles.chevron} tintColor={colors.inkMid} accessible={false} />
          </Pressable>
        );
      }}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={[styles.wineName, styles.center]}>Aucun vin prêt à boire</Text>
          <Text style={[styles.metadata, styles.center]}>
            Seuls les vins dont la durée de garde est renseignée et atteinte apparaissent ici.
          </Text>
        </View>
      }
    />
  );
  if (isLoading) content = <LoadingOverlay />;
  else if (error) content = <ErrorOverlay message={error.message} onConfirm={refresh} confirmLabel="Réessayer" />;

  return (
    <SafeAreaView edges={["top", "left", "right", "bottom"]} style={styles.screen}>
      {isFocused && <StatusBar style="dark" />}
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Text style={styles.backLabel}>Retour</Text>
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>Prêts à boire</Text>
        {total > 0 && !error && <Text style={styles.metadata}>{countLabel}</Text>}
      </View>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16, gap: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  back: { minHeight: 48, minWidth: 72, alignSelf: "flex-start", justifyContent: "center" },
  backLabel: { fontFamily: "DMSansMedium", fontSize: 15, color: colors.ink },
  title: { fontFamily: "PlayfairDisplay", fontSize: 26, color: colors.ink },
  list: { width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20 },
  row: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  wine: { flex: 1, minWidth: 0, gap: 3 },
  wineName: { fontFamily: "DMSansMedium", fontSize: 17, color: colors.ink },
  metadata: { fontFamily: "DMSans", fontSize: 15, color: colors.inkMid },
  chevron: { width: 24, height: 24, transform: [{ rotate: "180deg" }] },
  pressed: { backgroundColor: colors.bgAlt },
  empty: { paddingTop: 96, gap: 8, maxWidth: 360, alignSelf: "center" },
  center: { textAlign: "center" },
});
