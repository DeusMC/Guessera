import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useGameStore } from "@/store/gameStore";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - Spacing.xl * 3) / 2;

interface LevelConfig {
  id: number;
  name: string;
  range: [number, number];
  maxAttempts: number | null;
  timeLimit: number | null;
  twist: string;
  description: string;
}

const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Classic",
    range: [1, 50],
    maxAttempts: null,
    timeLimit: null,
    twist: "standard",
    description: "Learn the basics with unlimited attempts",
  },
  {
    id: 2,
    name: "Precision",
    range: [1, 100],
    maxAttempts: 7,
    timeLimit: null,
    twist: "distance",
    description: "See exactly how far away you are",
  },
  {
    id: 3,
    name: "Hot & Cold",
    range: [1, 150],
    maxAttempts: 12,
    timeLimit: null,
    twist: "temperature",
    description: "No direction, only proximity hints",
  },
  {
    id: 4,
    name: "Binary",
    range: [1, 256],
    maxAttempts: 8,
    timeLimit: null,
    twist: "binary",
    description: "Think correctly or lose. 8 tries for 256 numbers",
  },
  {
    id: 5,
    name: "Reverse",
    range: [1, 100],
    maxAttempts: 10,
    timeLimit: null,
    twist: "reverse",
    description: "Everything is inverted. Adapt or fail",
  },
  {
    id: 6,
    name: "Silent",
    range: [1, 200],
    maxAttempts: 15,
    timeLimit: null,
    twist: "silent",
    description: "Only correct or incorrect. No hints",
  },
  {
    id: 7,
    name: "Moving",
    range: [1, 100],
    maxAttempts: 15,
    timeLimit: null,
    twist: "moving",
    description: "The target shifts after each guess",
  },
  {
    id: 8,
    name: "Deception",
    range: [1, 100],
    maxAttempts: 10,
    timeLimit: null,
    twist: "deception",
    description: "One lie exists. Trust carefully",
  },
  {
    id: 9,
    name: "Speed",
    range: [1, 300],
    maxAttempts: null,
    timeLimit: 30,
    twist: "timed",
    description: "30 seconds. Speed vs accuracy",
  },
  {
    id: 10,
    name: "Adaptive",
    range: [1, 100],
    maxAttempts: 12,
    timeLimit: null,
    twist: "adaptive",
    description: "The game fights back intelligently",
  },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function LevelCard({
  level,
  isUnlocked,
  bestScore,
  onPress,
  onInfoPress,
}: {
  level: LevelConfig;
  isUnlocked: boolean;
  bestScore: number | null;
  onPress: () => void;
  onInfoPress: () => void;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (isUnlocked) {
      scale.value = withSpring(0.96, { damping: 15, stiffness: 150 });
    }
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const handlePress = () => {
    if (isUnlocked) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.levelCard,
        {
          backgroundColor: theme.backgroundDefault,
          opacity: isUnlocked ? 1 : 0.5,
          width: CARD_WIDTH,
        },
        animatedStyle,
      ]}
    >
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.levelBadge,
            { backgroundColor: isUnlocked ? theme.primary : theme.textSecondary },
          ]}
        >
          <ThemedText
            type="small"
            style={[styles.levelNumber, { color: "#FFF" }]}
          >
            {level.id}
          </ThemedText>
        </View>
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onInfoPress();
          }}
          hitSlop={8}
        >
          <Feather name="info" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>

      <ThemedText type="h4" style={styles.levelName}>
        {level.name}
      </ThemedText>

      <ThemedText
        type="small"
        style={[styles.levelDescription, { color: theme.textSecondary }]}
        numberOfLines={2}
      >
        {level.description}
      </ThemedText>

      <View style={styles.cardFooter}>
        {!isUnlocked ? (
          <Feather name="lock" size={16} color={theme.textSecondary} />
        ) : bestScore !== null ? (
          <View style={styles.scoreContainer}>
            <Feather name="award" size={14} color={theme.success} />
            <ThemedText
              type="small"
              style={[styles.scoreText, { color: theme.success }]}
            >
              {bestScore}
            </ThemedText>
          </View>
        ) : (
          <View style={styles.scoreContainer}>
            <Feather name="play" size={14} color={theme.primary} />
            <ThemedText
              type="small"
              style={[styles.scoreText, { color: theme.primary }]}
            >
              Play
            </ThemedText>
          </View>
        )}
      </View>
    </AnimatedPressable>
  );
}

export default function LevelsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completedLevels, levelScores } = useGameStore();

  const isLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    return completedLevels.includes(levelId - 1);
  };

  const handleLevelPress = (level: LevelConfig) => {
    navigation.navigate("Game", { level });
  };

  const handleInfoPress = (level: LevelConfig) => {
    navigation.navigate("Rules", { level });
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Feather name="target" size={28} color={theme.primary} />
            <ThemedText type="h1" style={styles.title}>
              Guess the Number
            </ThemedText>
          </View>
          <ThemedText
            type="body"
            style={[styles.subtitle, { color: theme.textSecondary }]}
          >
            10 cognitive challenges await
          </ThemedText>
          <View style={styles.progressContainer}>
            <View
              style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${(completedLevels.length / 10) * 100}%`,
                  },
                ]}
              />
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {completedLevels.length}/10 completed
            </ThemedText>
          </View>
        </View>

        <View style={styles.grid}>
          {LEVELS.map((level) => (
            <LevelCard
              key={level.id}
              level={level}
              isUnlocked={isLevelUnlocked(level.id)}
              bestScore={levelScores[level.id] ?? null}
              onPress={() => handleLevelPress(level)}
              onInfoPress={() => handleInfoPress(level)}
            />
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  header: {
    marginBottom: Spacing["2xl"],
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  title: {
    marginBottom: 0,
  },
  subtitle: {
    marginTop: Spacing.sm,
  },
  progressContainer: {
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.lg,
    justifyContent: "space-between",
  },
  levelCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  levelBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  levelNumber: {
    fontWeight: "700",
  },
  levelName: {
    marginBottom: Spacing.xs,
  },
  levelDescription: {
    marginBottom: Spacing.md,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
  },
  scoreContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  scoreText: {
    fontWeight: "600",
  },
});
