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
  [BottlePages.ManageBottle]: undefined;
  [BottlePages.BottleDetail]: { id: string };
  [BottlePages.BottleEdit]: { id: string };
};

export type BottomTabsParamList = {
  [BottlePages.Accueil]: undefined;
  [BottlePages.Add]: undefined;
  [BottlePages.Cave]: { archived?: boolean; wineType?: string | null } | undefined;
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
