import React, { useEffect, useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";
import { Image, Text, View } from "react-native";
import PantallaPrincipal from "./components/PantallaPrincipal";
import Perfil from "./components/Perfil";
import Actividades from "./components/Actividades";

type IconName =
  | "home"
  | "add-circle-outline"
  | "emoji-events"
  | "person"
  | "science"
  | "category"
  | "loop"
  | "code"
  | "functions";

// Definir el Tab Navigator global
const Tab = createBottomTabNavigator();

export default function InicioTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: IconName = "home"; // Valor predeterminado
          if (route.name === "Inicio") iconName = "home";
          else if (route.name === "Actividades")
            iconName = "add-circle-outline";
          // else if (route.name === "Logros") iconName = "emoji-events";
          else if (route.name === "Perfil") iconName = "person";
          // else if (route.name === "Aula") iconName = "category"; // Icono para Aula
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "black",
        tabBarInactiveTintColor: "#365ec9",
        tabBarStyle: { backgroundColor: "#6b8be3", height: 60 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "bold" },
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={PantallaPrincipal}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Actividades"
        component={Actividades}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Perfil"
        component={Perfil}
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}
