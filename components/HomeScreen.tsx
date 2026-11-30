import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { BottomTabsParamList, RootStackParamList } from "../App";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { WINE_TYPE_LABELS } from "../UI/WineTypeBadge";
import { useBottlesService } from "../api/apiState";
import { Bottle } from "../api/schema";
import { BottlePages } from "../constants/bottlePages";

const WINE_TYPE_CONFIG: Record<
  Bottle["type"],
  { color: string; borderColor?: string }
> = {
  RED: { color: "#8B1A1A" },
  WHITE: { color: "#EDD87A", borderColor: "#C8A845" },
  PINK: { color: "#E8A0A0" },
  SPARKLING: { color: "#B8D9C8", borderColor: "#7CB39A" },
  CHAMPAGNE: { color: "#F5D060", borderColor: "#C9A120" },
  SWEET: { color: "#C4956A" },
};

export default function HomeScreen({ navigation }: BottomTabScreenProps<BottomTabsParamList>) {
  const insets = useSafeAreaInsets();

  const { getAllBottles } = useBottlesService(undefined, false);
  const bottles: Bottle[] = getAllBottles.data ?? [];
  const isLoading = getAllBottles.isLoading;

  const stats = useMemo(
    () => ({
      total: bottles.reduce((sum, b) => sum + (b.quantity ?? 1), 0),
      appellations: new Set(bottles.map((b) => b.appellation).filter(Boolean))
        .size,
      regions: new Set(bottles.map((b) => b.region).filter(Boolean)).size,
    }),
    [bottles],
  );

  const typeCounts = useMemo(
    () =>
      bottles.reduce<Partial<Record<Bottle["type"], number>>>((acc, b) => {
        acc[b.type] = (acc[b.type] ?? 0) + 1;
        return acc;
      }, {}),
    [bottles],
  );

  const recentBottles = useMemo(
    () =>
      [...bottles]
        .sort(
          (a, b) =>
            new Date(b.creationDate ?? 0).getTime() -
            new Date(a.creationDate ?? 0).getTime(),
        )
        .slice(0, 4),
    [bottles],
  );

  const goToCave = (wineType: string | null = null) =>
    navigation.navigate(BottlePages.Cave, { wineType });

  const goToBottle = (id: string) => {
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()
      ?.navigate(BottlePages.BottleDetail, { id });
  };

  return (
    <ScrollView
      className="flex-1 bg-homeBg"
      contentContainerStyle={{ flexGrow: 1 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── En-tête sombre ── */}
      <View
        className="bg-homeBg px-5 pb-5"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View className="flex-row justify-between items-center mb-4">
          <Image
            source={require("../assets/icon.png")}
            className="w-[2.125rem] h-[2.125rem] rounded-full"
          />
          <View className="flex-row items-center gap-3">
            <Ionicons
              name="notifications-outline"
              size={22}
              color="rgba(255,255,255,0.55)"
            />
            <View className="w-[1.875rem] h-[1.875rem] rounded-full bg-gold items-center justify-center">
              <Text className="text-white font-[DMSans] text-[0.6875rem]">
                SR
              </Text>
            </View>
          </View>
        </View>

        <Text className="text-white font-[CormorantGaramond] text-[1.75rem] mb-[1.125rem]">
          Bonjour, Stéphanie
        </Text>

        {isLoading ? (
          <ActivityIndicator
            color="#C4522A"
            size="small"
            style={{ marginTop: 20 }}
          />
        ) : (
          <View className="flex-row gap-2">
            <View className="flex-1 bg-white/[0.07] rounded-xl py-3 px-2 items-center">
              <Text className="font-[CormorantGaramondSemiBold] text-2xl leading-[1.75rem] text-terracotta">
                {stats.total}
              </Text>
              <Text className="text-white/40 font-[DMSans] text-[0.625rem] mt-[0.1875rem]">
                bouteilles
              </Text>
            </View>
            <View className="flex-1 bg-white/[0.07] rounded-xl py-3 px-2 items-center">
              <Text className="font-[CormorantGaramondSemiBold] text-2xl leading-[1.75rem] text-gold">
                {stats.appellations}
              </Text>
              <Text className="text-white/40 font-[DMSans] text-[0.625rem] mt-[0.1875rem]">
                appellations
              </Text>
            </View>
            <View className="flex-1 bg-white/[0.07] rounded-xl py-3 px-2 items-center">
              <Text className="font-[CormorantGaramondSemiBold] text-2xl leading-[1.75rem] text-sage">
                {stats.regions}
              </Text>
              <Text className="text-white/40 font-[DMSans] text-[0.625rem] mt-[0.1875rem]">
                régions
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* ── Zone claire ── */}
      <View className="bg-homeContent rounded-t-[1.375rem] pt-[1.125rem] px-4 pb-8 flex-grow">
        {/* Types de vin */}
        <View className="mb-[1.375rem]">
          <View className="flex-row justify-between items-center mb-[0.625rem]">
            <Text className="font-[DMSansMedium] text-sm text-homeInk">
              Types de vin
            </Text>
            <TouchableOpacity onPress={() => goToCave()}>
              <Text className="font-[DMSans] text-xs text-terracotta">
                Voir tout
              </Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row flex-wrap gap-[0.4375rem]">
            {(
              Object.entries(WINE_TYPE_CONFIG) as [
                Bottle["type"],
                (typeof WINE_TYPE_CONFIG)[Bottle["type"]],
              ][]
            ).map(([type, config]) => (
              <TouchableOpacity
                key={type}
                accessibilityRole="button"
                accessibilityLabel={`Voir les vins : ${WINE_TYPE_LABELS[type]}`}
                onPress={() => goToCave(type)}
                className="w-[30.5%] bg-white rounded-[0.625rem] py-[0.5625rem] px-[0.375rem] items-center border-[0.03125rem] border-homeBorder"
              >
                <View
                  className="w-[1.125rem] h-[1.125rem] rounded-full mb-[0.3125rem]"
                  style={[
                    { backgroundColor: config.color },
                    config.borderColor
                      ? { borderWidth: 1, borderColor: config.borderColor }
                      : undefined,
                  ]}
                />
                <Text className="font-[DMSans] text-[0.625rem] text-homeInk text-center leading-[0.875rem]">
                  {WINE_TYPE_LABELS[type]}
                </Text>
                <Text className="font-[DMSans] text-[0.625rem] text-homeMuted mt-[0.125rem]">
                  {typeCounts[type] ?? 0}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Ajouts récents */}
        <View className="mb-[1.375rem]">
          <View className="flex-row justify-between items-center mb-[0.625rem]">
            <Text className="font-[DMSansMedium] text-sm text-homeInk">
              Ajouts récents
            </Text>
            <TouchableOpacity onPress={() => goToCave()}>
              <Text className="font-[DMSans] text-xs text-terracotta">
                Voir tout
              </Text>
            </TouchableOpacity>
          </View>

          {!isLoading && recentBottles.length === 0 ? (
            <Text className="font-[DMSans] text-[0.8125rem] text-homeMuted text-center mt-4 italic leading-5">
              Votre cave est vide — ajoutez votre première bouteille.
            </Text>
          ) : (
            recentBottles.map((bottle) => (
              <TouchableOpacity
                key={bottle.id}
                className="flex-row items-center bg-white rounded-xl mb-2 overflow-hidden border-[0.03125rem] border-homeBorder"
                onPress={() => goToBottle(bottle.id)}
                activeOpacity={0.75}
              >
                <View
                  className="w-1 self-stretch"
                  style={{
                    backgroundColor:
                      WINE_TYPE_CONFIG[bottle.type]?.color ?? "#C4522A",
                  }}
                />
                <View className="flex-1 py-3 px-3">
                  <Text
                    className="font-[CormorantGaramond] text-[0.9375rem] text-homeInk mb-[0.125rem]"
                    numberOfLines={1}
                  >
                    {bottle.cuvee || bottle.name}
                  </Text>
                  <Text
                    className="font-[DMSans] text-[0.6875rem] text-homeMuted"
                    numberOfLines={1}
                  >
                    {bottle.cuvee ? `${bottle.name} · ${bottle.appellation}` : bottle.appellation}
                  </Text>
                </View>
                <View className="pr-[0.875rem] items-end gap-1">
                  <Text className="font-[CormorantGaramond] text-base text-gold">
                    {bottle.vintage}
                  </Text>
                  <Text className="font-[DMSans] text-[0.6875rem] text-homeMuted">
                    ×{bottle.quantity ?? 1}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
}
