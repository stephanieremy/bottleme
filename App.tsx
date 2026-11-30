
/
Claude a terminé la réponse.

  Orchestrated full component delivery with navigation integration and constants definition
Orchestrated full component delivery with navigation integration and constants definition
Tu as raison, je repasse en mode fichiers complets.

  App.js
js
import "./global.css";
import { StatusBar } from "expo-status-bar";
import { TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import ManageBottle from "./screens/ManageBottle";
import BottleDetail from "./screens/BottleDetail";
import BottleEdit from "./screens/BottleEdit";
import AllBottles from "./screens/AllBottles";
import HomeScreen from "./components/HomeScreen";
import { Ionicons } from "@expo/vector-icons";
import { BottlePages } from "./constants/bottlePages";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  PlayfairDisplay_700Bold,
  PlayfairDisplay_900Black,
} from "@expo-google-fonts/playfair-display";
import {
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_600SemiBold,
} from "@expo-google-fonts/cormorant-garamond";
import {
  DMSans_400Regular,
  DMSans_500Medium,
} from "@expo-google-fonts/dm-sans";

export type RootStackParamList = {
  BottlesOverview: undefined;
  [BottlePages.ManageBottle]: { bottleId?: string } | undefined;
  [BottlePages.BottleDetail]: { id: string };
  [BottlePages.BottleEdit]: { id: string };
};

export type BottomTabsParamList = {
  [BottlePages.Accueil]: undefined;
  [BottlePages.Add]: undefined;
  [BottlePages.Cave]: { archived?: boolean } | undefined;
  [BottlePages.Archives]: { archived?: boolean } | undefined;
};

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator<RootStackParamList>();
const BottomTabs = createBottomTabNavigator<BottomTabsParamList>();

function BottlesOverview() {
  return (
    <BottomTabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1A0C06" },
        headerTintColor: "white",
        tabBarStyle: {
          backgroundColor: "white",
          borderTopColor: "#EDE8E1",
          borderTopWidth: 0.5,
        },
        tabBarActiveTintColor: "#C4522A",
        tabBarInactiveTintColor: "#C4B49A",
      }}
    >
      <BottomTabs.Screen
        name={BottlePages.Accueil}
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarLabel: "Accueil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <BottomTabs.Screen
        name={BottlePages.Add}
        component={HomeScreen}
        options={({ navigation }) => ({
          tabBarLabel: () => null,
          tabBarButton: () => (
            <TouchableOpacity
              style={{
                top: -18,
                alignSelf: "center",
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: "#C4522A",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 3,
                borderColor: "white",
                elevation: 4,
              }}
              onPress={() =>
                navigation.getParent()?.navigate(BottlePages.ManageBottle)
              }
            >
              <Ionicons name="add" color="white" size={28} />
            </TouchableOpacity>
          ),
        })}
      />
      <BottomTabs.Screen
        name={BottlePages.Cave}
        component={AllBottles}
        initialParams={{ archived: false }}
        options={{
          title: "Ma cave",
          tabBarLabel: "Cave",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="archive-outline" color={color} size={size} />
          ),
        }}
      />
      <BottomTabs.Screen
        name={BottlePages.Archives}
        component={AllBottles}
        initialParams={{ archived: true }}
        options={{
          title: "Archives",
          tabBarLabel: "Archives",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-done-outline" color={color} size={size} />
          ),
        }}
      />
    </BottomTabs.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay: PlayfairDisplay_700Bold,
    PlayfairDisplayBlack: PlayfairDisplay_900Black,
    CormorantGaramond: CormorantGaramond_400Regular_Italic,
    CormorantGaramondSemiBold: CormorantGaramond_600SemiBold,
    DMSans: DMSans_400Regular,
    DMSansMedium: DMSans_500Medium,
  });

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: "#1E1A14" },
            headerTintColor: "white",
          }}
        >
          <Stack.Screen
            name="BottlesOverview"
            component={BottlesOverview}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={BottlePages.ManageBottle}
            component={ManageBottle}
            options={{ presentation: "modal" }}
          />
          <Stack.Screen
            name={BottlePages.BottleDetail}
            component={BottleDetail}
          />
          <Stack.Screen
            name={BottlePages.BottleEdit}
            component={BottleEdit}
            options={{ presentation: "modal" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}
components/BottleItem.jsx
jsx
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GlobalStyles } from "../constants/styles";
import { useNavigation } from "@react-navigation/native";
import { BottlePages } from "../constants/bottlePages";
import { WINE_REGION_LABELS } from "../constants/wineRegions";

const wineTypes = [
  { label: "Champagne", value: "CHAMPAGNE" },
  { label: "Vin rouge", value: "RED" },
  { label: "Vin blanc", value: "WHITE" },
  { label: "Vin rosé", value: "PINK" },
  { label: "Pétillant", value: "SPARKLING" },
  { label: "Liquoreux", value: "SWEET" },
];

function shortRegionLabel(region, customRegion, maxLength = 10) {
  if (!region) return null;
  const label =
    region === "OTHER" ? customRegion : WINE_REGION_LABELS[region] ?? region;
  if (!label) return null;
  return label.length > maxLength ? label.slice(0, maxLength) + "." : label;
}

function BottleItem({
                      id,
                      name,
                      appellation,
                      vintage,
                      type,
                      region,
                      customRegion,
                      quantity,
                    }) {
  const navigation = useNavigation();

  function handlePress() {
    navigation.navigate(BottlePages.BottleDetail, { id });
  }

  const regionLabel = shortRegionLabel(region, customRegion);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <View style={styles.container}>
        <View style={styles.info}>
          <Text style={[styles.text, styles.descriptionContainer]}>
            {appellation}
          </Text>
          <Text style={styles.text}>
            {wineTypes.find((t) => type === t.value)?.label}
          </Text>
          <View style={styles.pills}>
            {regionLabel && (
              <View style={styles.pill}>
                <Text style={styles.pillText}>{regionLabel}</Text>
              </View>
            )}
            {quantity != null && (
              <View style={[styles.pill, styles.pillQuantity]}>
                <Text style={styles.pillText}>{quantity} btl</Text>
              </View>
            )}
          </View>
        </View>
        <View style={styles.vintageContainer}>
          <Text style={styles.vintageText}>{vintage}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default BottleItem;

const styles = StyleSheet.create({
  container: {
    padding: 12,
    marginVertical: 8,
    backgroundColor: GlobalStyles.colors.primary500,
    flexDirection: "row",
    justifyContent: "space-between",
    borderRadius: 6,
    elevation: 3,
    shadowRadius: 4,
    shadowColor: GlobalStyles.colors.gray500,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 4,
  },
  info: {
    flex: 1,
  },
  text: {
    color: GlobalStyles.colors.primary100,
  },
  descriptionContainer: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: "bold",
  },
  pills: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  pill: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillQuantity: {
    backgroundColor: "rgba(61,122,88,0.4)",
  },
  pillText: {
    color: GlobalStyles.colors.primary100,
    fontSize: 12,
  },
  vintageContainer: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: "white",
    borderRadius: 4,
    alignContent: "center",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 60,
  },
  vintageText: {
    color: GlobalStyles.colors.primary500,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
});
Pour la constante WINE_REGIONS de tout à l'heure, il me manque toujours le contenu actuel de constants/wineRegions.ts (celui qui exporte déjà WINE_REGION_LABELS, utilisé ci-dessus et dans BottleDetail) — colle-le moi et je te fais la constante complète sans dupliquer les libellés.


import { StyleSheet, Text, View } from "react-native"; import { useState } from "react"; import Input from "../UI/Input"; import Button from "../UI/Button"; import Select from "../UI/Select"; import { GlobalStyles } from "../constants/styles"; const WINE_TYPES = [ { label: "Rouge", value: "RED" }

  pasted

  WINE_REGIONS est ici


  Identifié et consolidé constantes de régions vinicoles
  Identifié et consolidé constantes de régions vinicoles
  constants/wineRegions.ts — nouvelle constante centralisée, source unique pour WINE_REGIONS (utilisé par le Select) et WINE_REGION_LABELS (utilisé dans BottleItem et BottleDetail pour l'affichage), dérivé automatiquement du même tableau pour éviter tout écart entre les deux.

components/BottleForm.jsx — mis à jour pour importer WINE_REGIONS depuis cette constante au lieu de la dupliquer localement.


  Wineregions
TS

Bottleform
Code · JSX
C'est app.tsx


Rectified file extension from JavaScript to TypeScript
Rectified file extension from JavaScript to TypeScript
Corrigé, merci pour la précision — logique vu que le fichier importe déjà des types (RootStackParamList, BottomTabsParamList).


  App
Code · TSX






Claude est une IA et peut faire des erreurs. Veuillez vérifier les réponses.


  App · TSX
import "./global.css";
import { StatusBar } from "expo-status-bar";
import { TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import ManageBottle from "./screens/ManageBottle";
import BottleDetail from "./screens/BottleDetail";
import BottleEdit from "./screens/BottleEdit";
import AllBottles from "./screens/AllBottles";
import HomeScreen from "./components/HomeScreen";
import { Ionicons } from "@expo/vector-icons";
import { BottlePages } from "./constants/bottlePages";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import {
  PlayfairDisplay_700Bold,
  PlayfairDisplay_900Black,
} from "@expo-google-fonts/playfair-display";
import {
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_600SemiBold,
} from "@expo-google-fonts/cormorant-garamond";
import {
  DMSans_400Regular,
  DMSans_500Medium,
} from "@expo-google-fonts/dm-sans";

export type RootStackParamList = {
  BottlesOverview: undefined;
  [BottlePages.ManageBottle]: { bottleId?: string } | undefined;
  [BottlePages.BottleDetail]: { id: string };
  [BottlePages.BottleEdit]: { id: string };
};

export type BottomTabsParamList = {
  [BottlePages.Accueil]: undefined;
  [BottlePages.Add]: undefined;
  [BottlePages.Cave]: { archived?: boolean } | undefined;
  [BottlePages.Archives]: { archived?: boolean } | undefined;
};

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator<RootStackParamList>();
const BottomTabs = createBottomTabNavigator<BottomTabsParamList>();

function BottlesOverview() {
  return (
    <BottomTabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1A0C06" },
        headerTintColor: "white",
        tabBarStyle: {
          backgroundColor: "white",
          borderTopColor: "#EDE8E1",
          borderTopWidth: 0.5,
        },
        tabBarActiveTintColor: "#C4522A",
        tabBarInactiveTintColor: "#C4B49A",
      }}
    >
      <BottomTabs.Screen
        name={BottlePages.Accueil}
        component={HomeScreen}
        options={{
          headerShown: false,
          tabBarLabel: "Accueil",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" color={color} size={size} />
          ),
        }}
      />
      <BottomTabs.Screen
        name={BottlePages.Add}
        component={HomeScreen}
        options={({ navigation }) => ({
          tabBarLabel: () => null,
          tabBarButton: () => (
            <TouchableOpacity
              style={{
                top: -18,
                alignSelf: "center",
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: "#C4522A",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 3,
                borderColor: "white",
                elevation: 4,
              }}
              onPress={() =>
                navigation.getParent()?.navigate(BottlePages.ManageBottle)
              }
            >
              <Ionicons name="add" color="white" size={28} />
            </TouchableOpacity>
          ),
        })}
      />
      <BottomTabs.Screen
        name={BottlePages.Cave}
        component={AllBottles}
        initialParams={{ archived: false }}
        options={{
          title: "Ma cave",
          tabBarLabel: "Cave",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="archive-outline" color={color} size={size} />
          ),
        }}
      />
      <BottomTabs.Screen
        name={BottlePages.Archives}
        component={AllBottles}
        initialParams={{ archived: true }}
        options={{
          title: "Archives",
          tabBarLabel: "Archives",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="checkmark-done-outline" color={color} size={size} />
          ),
        }}
      />
    </BottomTabs.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay: PlayfairDisplay_700Bold,
    PlayfairDisplayBlack: PlayfairDisplay_900Black,
    CormorantGaramond: CormorantGaramond_400Regular_Italic,
    CormorantGaramondSemiBold: CormorantGaramond_600SemiBold,
    DMSans: DMSans_400Regular,
    DMSansMedium: DMSans_500Medium,
  });

  if (!fontsLoaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: "#1E1A14" },
            headerTintColor: "white",
          }}
        >
          <Stack.Screen
            name="BottlesOverview"
            component={BottlesOverview}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={BottlePages.ManageBottle}
            component={ManageBottle}
            options={{ presentation: "modal" }}
          />
          <Stack.Screen
            name={BottlePages.BottleDetail}
            component={BottleDetail}
          />
          <Stack.Screen
            name={BottlePages.BottleEdit}
            component={BottleEdit}
            options={{ presentation: "modal" }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}

