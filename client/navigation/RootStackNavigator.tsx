import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import GameScreen from "@/screens/GameScreen";
import PostGameScreen from "@/screens/PostGameScreen";
import RulesScreen from "@/screens/RulesScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type LevelConfig = {
  id: number;
  name: string;
  range: [number, number];
  maxAttempts: number | null;
  timeLimit: number | null;
  twist: string;
  description: string;
};

export type GameResult = {
  levelId: number;
  won: boolean;
  attempts: number;
  timeElapsed: number;
  targetNumber: number;
  guessHistory: Array<{
    guess: number;
    feedback: string;
    distance?: number;
  }>;
  efficiency: number;
};

export type RootStackParamList = {
  Main: undefined;
  Game: { level: LevelConfig };
  PostGame: { result: GameResult; level: LevelConfig };
  Rules: { level: LevelConfig };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="PostGame"
        component={PostGameScreen}
        options={{
          presentation: "modal",
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="Rules"
        component={RulesScreen}
        options={{
          presentation: "modal",
          headerTitle: "Level Rules",
        }}
      />
    </Stack.Navigator>
  );
}
