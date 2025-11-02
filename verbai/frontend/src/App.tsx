import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React, { createContext, useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView, StyleSheet } from "react-native";

import { colors } from "./theme";
import type { PriceData, WatchlistEntry } from "./services/api";
import { HomeScreen } from "./screens/HomeScreen";
import { WatchlistScreen } from "./screens/WatchlistScreen";

type RootStackParamList = {
  Home: undefined;
  Watchlist: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export interface VerbAiContextValue {
  watchlist: WatchlistEntry[];
  setWatchlist: React.Dispatch<React.SetStateAction<WatchlistEntry[]>>;
  latestPrice: PriceData | null;
  setLatestPrice: React.Dispatch<React.SetStateAction<PriceData | null>>;
  uid: string;
}

export const VerbAiContext = createContext<VerbAiContextValue | undefined>(undefined);

const DEMO_USER_ID = "demoUser";

export default function App() {
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>([]);
  const [latestPrice, setLatestPrice] = useState<PriceData | null>(null);

  const contextValue = useMemo(
    () => ({
      watchlist,
      setWatchlist,
      latestPrice,
      setLatestPrice,
      uid: DEMO_USER_ID,
    }),
    [watchlist, latestPrice],
  );

  return (
    <VerbAiContext.Provider value={contextValue}>
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.textPrimary,
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: "VerbAI" }} />
            <Stack.Screen name="Watchlist" component={WatchlistScreen} options={{ title: "Watchlist" }} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaView>
    </VerbAiContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
