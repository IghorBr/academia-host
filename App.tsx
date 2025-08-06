import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import HomeScreen from "./screens/HomeScreen";
import ServerScreen from "./screens/HostScreen";
import GameScreen from "./screens/GameScreen";
import { Jogador } from "./game/Academia";
import { SocketProvider } from "./contexts/SocketContext";

// .\gradlew assembleDebug

export type RootStackParamList = {
  Home: undefined;
  Server: undefined;
  Game: {
    jogadores: Jogador[];
  };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SocketProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Home">
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: "Academia Host" }}
          />
          <Stack.Screen
            name="Server"
            component={ServerScreen}
            options={{ title: "Servidor" }}
          />
          <Stack.Screen name="Game" component={GameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SocketProvider>
  );
}
