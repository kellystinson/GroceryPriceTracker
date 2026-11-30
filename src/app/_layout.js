/**
 * Grocery Price Tracker
 *
 * @file _layout.js
 * @description Configures application tab navigation and provides
 *              shared grocery data context.
 * @author Kelly Stinson
 */

import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../constants/theme";
import { GroceryProvider } from "../context/GroceryContext";

/**
 * Configures the three application tabs, shared grocery provider, and status bar.
 *
 * @returns {React.JSX.Element} Rendered component.
 */
export default function RootLayout() {
  return (
    <GroceryProvider>
      <StatusBar style="light" />

      <Tabs
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.primary,
          },
          headerTintColor: Colors.white,
          headerTitleStyle: {
            fontWeight: "bold",
          },
          tabBarActiveTintColor: Colors.primary,
          tabBarInactiveTintColor: Colors.textSecondary,
          tabBarStyle: {
            backgroundColor: Colors.surface,
            borderTopColor: Colors.border,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "500",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Grocery Items",
            tabBarLabel: "Items",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="basket-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="compare"
          options={{
            title: "Compare Prices",
            tabBarLabel: "Compare",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bar-chart-outline" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="history"
          options={{
            title: "Price History",
            tabBarLabel: "History",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="time-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </GroceryProvider>
  );
}
