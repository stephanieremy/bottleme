import "./global.css";
import { StatusBar } from "expo-status-bar";
import { createNavigationContainerRef, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import ManageBottle from "./screens/ManageBottle";
import BottleDetail from "./screens/BottleDetail";
import BottleEdit from "./screens/BottleEdit";
import AllBottles from "./screens/AllBottles";
import HomeScreen from "./components/HomeScreen";
import WineMaturityScreen from "./screens/WineMaturityScreen";
import { WineMaturityProvider } from "./components/WineMaturityProvider";
import { BottlePages } from "./constants/bottlePages";
import BottleTabBar from "./UI/BottleTabBar";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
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
  [BottlePages.Archives]: { archived: true };
  [BottlePages.WineMaturity]: undefined;
  [BottlePages.ManageBottle]: undefined;
  [BottlePages.BottleDetail]: { id: string };
  [BottlePages.BottleEdit]: { id: string };
};

export type BottomTabsParamList = {
  [BottlePages.Accueil]: undefined;
  [BottlePages.Cave]: { archived?: boolean; wineType?: string | null } | undefined;
};

const queryClient = new QueryClient();
const navigationRef = createNavigationContainerRef<RootStackParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();
const BottomTabs = createBottomTabNavigator<BottomTabsParamList>();

function openWineMaturity() {
  if (navigationRef.isReady()) navigationRef.navigate(BottlePages.WineMaturity);
}

function BottlesOverview({ navigation }: NativeStackScreenProps<RootStackParamList, "BottlesOverview">) {
  return (
    <BottomTabs.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <BottleTabBar {...props} onAdd={() => navigation.navigate(BottlePages.ManageBottle)} />
      )}
    >
      <BottomTabs.Screen name={BottlePages.Accueil} component={HomeScreen} />
      <BottomTabs.Screen name={BottlePages.Cave} component={AllBottles} />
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
      <WineMaturityProvider open={openWineMaturity}>
        <NavigationContainer ref={navigationRef}>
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
              name={BottlePages.Archives}
              component={AllBottles}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={BottlePages.WineMaturity}
              component={WineMaturityScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={BottlePages.ManageBottle}
              component={ManageBottle}
              options={{ presentation: "modal", headerShown: false, gestureEnabled: false }}
            />
            <Stack.Screen
              name={BottlePages.BottleDetail}
              component={BottleDetail}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name={BottlePages.BottleEdit}
              component={BottleEdit}
              options={{ presentation: "modal", headerShown: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </WineMaturityProvider>
    </QueryClientProvider>
  );
}
