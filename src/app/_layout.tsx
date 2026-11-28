import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "@/state/app-store";
import { CloudSyncProvider } from "@/state/cloud-sync";
import { colors } from "@/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <CloudSyncProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.ink },
              headerTintColor: colors.paper,
              headerTitleStyle: { fontWeight: "800" },
              contentStyle: { backgroundColor: colors.ink },
            }}
          >
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="practice-session" options={{ title: "Practice" }} />
            <Stack.Screen name="mock-session" options={{ title: "Timed mock" }} />
            <Stack.Screen name="notes" options={{ title: "Notes" }} />
          </Stack>
        </CloudSyncProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
