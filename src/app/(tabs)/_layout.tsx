import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { colors } from "@/theme";

type IconName = ComponentProps<typeof Ionicons>["name"];

const tabs: { name: string; title: string; icon: IconName; focus: IconName }[] = [
  { name: "index", title: "Today", icon: "home-outline", focus: "home" },
  { name: "planner", title: "Plan", icon: "calendar-outline", focus: "calendar" },
  { name: "practice", title: "Practice", icon: "help-circle-outline", focus: "help-circle" },
  { name: "library", title: "Library", icon: "library-outline", focus: "library" },
  { name: "profile", title: "You", icon: "person-outline", focus: "person" },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.ink2,
          borderTopColor: "rgba(242,237,228,0.10)",
          height: 68,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: colors.lime,
        tabBarInactiveTintColor: colors.paper3,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "800", letterSpacing: 0.2 },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, focused, size }) => (
              <Ionicons
                name={focused ? tab.focus : tab.icon}
                size={size ?? 22}
                color={typeof color === "string" ? color : colors.paper}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
