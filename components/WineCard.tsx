import { Pressable, View, Text } from "react-native";
import { WineTypeBadge } from "../UI/WineTypeBadge";
import { BadgeInfo } from "../UI/BadgeInfo";
import type { Bottle } from "../api/schema";
import { WINE_REGION_LABELS } from "../constants/wineRegions";

export function WineCard({ bottle, onPress }: { bottle: Bottle; onPress: () => void }) {
  const region = bottle.region === "OTHER"
    ? bottle.customRegion ?? WINE_REGION_LABELS.OTHER
    : WINE_REGION_LABELS[bottle.region ?? ""];
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="bg-surface rounded-2xl border border-border px-[0.875rem] py-[0.625rem] flex-row gap-3 items-start">
      <View className="items-start gap-[0.3125rem] w-[4.375rem] justify-start">
        <Text className="font-[PlayfairDisplayBlack] text-[1.375rem] text-gold">
          {bottle?.vintage}
        </Text>
        <WineTypeBadge type={bottle?.type} />
      </View>
      <View className="flex-1 gap-3 justify-start">
        <Text className="font-[PlayfairDisplay] text-[0.9375rem] text-ink shrink flex-wrap pt-[0.375rem]">
          {bottle.cuvee || bottle.name}
        </Text>
        <Text className="font-[CormorantGaramond] italic text-xs text-inkMid">
          {bottle.cuvee ? `${bottle.name} · ${bottle.appellation}` : bottle.appellation}
        </Text>
        <View className="flex-row gap-[0.4375rem] flex-wrap">
          {region && <BadgeInfo type="region">{region}</BadgeInfo>}
          <BadgeInfo type="quantity">×{bottle.quantity ?? 1} bout.</BadgeInfo>
          {bottle.price != null && <BadgeInfo type="price">{bottle?.price}€</BadgeInfo>}
        </View>
      </View>
      {bottle.score != null && (
        <View className="items-center justify-start">
          <Text className="font-[PlayfairDisplayBlack] text-[1.625rem] text-gold">
            {bottle.score}
          </Text>
          <Text className="font-[DMSans] text-[0.625rem] text-inkLight uppercase tracking-[0.0625rem]">
            Points
          </Text>
        </View>
      )}
    </Pressable>
  );
}
