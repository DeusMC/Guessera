import React, { useMemo, useState } from "react";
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
  FadeInDown,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useGameStore } from "@/store/gameStore";
import { CLASSIC_GAME_LEVELS, getDailyLevels, getInfiniteLevel, GeneratedLevel } from "@/lib/levelGenerator";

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
  isGenerated?: boolean;
  modifiers?: string[];
}

const CORE_LEVELS: LevelConfig[] = [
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
  isGenerated,
  compact,
}: {
  level: LevelConfig;
  isUnlocked: boolean;
  bestScore: number | null;
  onPress: () => void;
  onInfoPress: () => void;
  isGenerated?: boolean;
  compact?: boolean;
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

  const badgeColor = isGenerated ? theme.secondary : theme.primary;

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
          width: compact ? "100%" : CARD_WIDTH,
        },
        animatedStyle,
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.levelBadge,
              { backgroundColor: isUnlocked ? badgeColor : theme.textSecondary },
            ]}
          >
            {isGenerated ? (
              <Feather name="zap" size={14} color="#FFF" />
            ) : (
              <ThemedText
                type="small"
                style={[styles.levelNumber, { color: "#FFF" }]}
              >
                {level.id}
              </ThemedText>
            )}
          </View>
          {isGenerated ? (
            <View style={[styles.generatedTag, { backgroundColor: theme.secondary + "20" }]}>
              <ThemedText type="small" style={{ color: theme.secondary, fontSize: 10 }}>
                GENERATED
              </ThemedText>
            </View>
          ) : null}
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

      <ThemedText type="h4" style={styles.levelName} numberOfLines={1}>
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
            <Feather name="play" size={14} color={badgeColor} />
            <ThemedText
              type="small"
              style={[styles.scoreText, { color: badgeColor }]}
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
  const [infiniteIndex, setInfiniteIndex] = useState(0);

  const dailyLevels = useMemo(() => getDailyLevels(3), []);
  const infiniteLevel = useMemo(() => getInfiniteLevel(infiniteIndex), [infiniteIndex]);

  const isCoreLevelUnlocked = (levelId: number) => {
    if (levelId === 1) return true;
    return completedLevels.includes(levelId - 1);
  };

  const isClassicLevelUnlocked = (levelId: number) => {
    return completedLevels.length >= 5;
  };

  const handleLevelPress = (level: LevelConfig) => {
    navigation.navigate("Game", { level });
  };

  const handleInfoPress = (level: LevelConfig) => {
    navigation.navigate("Rules", { level });
  };

  const handleGenerateNew = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setInfiniteIndex((prev) => prev + 1);
  };

  const coreCompleted = CORE_LEVELS.filter((l) => completedLevels.includes(l.id)).length;
  const classicCompleted = CLASSIC_GAME_LEVELS.filter((l) => completedLevels.includes(l.id)).length;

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
            Cognitive challenges await
          </ThemedText>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="h3">Core Challenges</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {coreCompleted}/10
            </ThemedText>
          </View>
          <View style={styles.progressContainer}>
            <View
              style={[styles.progressBar, { backgroundColor: theme.backgroundSecondary }]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${(coreCompleted / 10) * 100}%`,
                  },
                ]}
              />
            </View>
          </View>
          <View style={styles.grid}>
            {CORE_LEVELS.map((level) => (
              <LevelCard
                key={level.id}
                level={level}
                isUnlocked={isCoreLevelUnlocked(level.id)}
                bestScore={levelScores[level.id] ?? null}
                onPress={() => handleLevelPress(level)}
                onInfoPress={() => handleInfoPress(level)}
              />
            ))}
          </View>
        </View>

        <Animated.View entering={FadeInDown.delay(100)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Feather name="star" size={18} color={theme.warning} />
              <ThemedText type="h3">Classic Games</ThemedText>
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {classicCompleted}/6
            </ThemedText>
          </View>
          {completedLevels.length < 5 ? (
            <View style={[styles.lockedBanner, { backgroundColor: theme.backgroundDefault }]}>
              <Feather name="lock" size={20} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Complete 5 core levels to unlock
              </ThemedText>
            </View>
          ) : (
            <View style={styles.classicGrid}>
              {CLASSIC_GAME_LEVELS.map((level) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  isUnlocked={isClassicLevelUnlocked(level.id)}
                  bestScore={levelScores[level.id] ?? null}
                  onPress={() => handleLevelPress(level)}
                  onInfoPress={() => handleInfoPress(level)}
                  compact
                />
              ))}
            </View>
          )}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Feather name="sun" size={18} color={theme.accent} />
              <ThemedText type="h3">Daily Challenges</ThemedText>
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Refreshes daily
            </ThemedText>
          </View>
          <View style={styles.dailyGrid}>
            {dailyLevels.map((level, index) => (
              <LevelCard
                key={level.id}
                level={level}
                isUnlocked={true}
                bestScore={levelScores[level.id] ?? null}
                onPress={() => handleLevelPress(level)}
                onInfoPress={() => handleInfoPress(level)}
                isGenerated
                compact
              />
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Feather name="shuffle" size={18} color={theme.secondary} />
              <ThemedText type="h3">Infinite Mode</ThemedText>
            </View>
          </View>
          <View style={[styles.infiniteCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.infiniteInfo}>
              <ThemedText type="h4">{infiniteLevel.name}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {infiniteLevel.description}
              </ThemedText>
              <View style={styles.infiniteStats}>
                <View style={styles.statChip}>
                  <ThemedText type="small" style={{ color: theme.primary }}>
                    {infiniteLevel.range[0]}-{infiniteLevel.range[1]}
                  </ThemedText>
                </View>
                {infiniteLevel.maxAttempts ? (
                  <View style={styles.statChip}>
                    <ThemedText type="small" style={{ color: theme.warning }}>
                      {infiniteLevel.maxAttempts} tries
                    </ThemedText>
                  </View>
                ) : null}
                {infiniteLevel.timeLimit ? (
                  <View style={styles.statChip}>
                    <ThemedText type="small" style={{ color: theme.error }}>
                      {infiniteLevel.timeLimit}s
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </View>
            <View style={styles.infiniteActions}>
              <Button
                onPress={() => handleLevelPress(infiniteLevel)}
                style={{ flex: 1 }}
              >
                Play
              </Button>
              <Pressable
                onPress={handleGenerateNew}
                style={[styles.refreshButton, { backgroundColor: theme.secondary + "20" }]}
              >
                <Feather name="refresh-cw" size={20} color={theme.secondary} />
              </Pressable>
            </View>
          </View>
        </Animated.View>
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
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  progressContainer: {
    marginBottom: Spacing.lg,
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
  classicGrid: {
    gap: Spacing.md,
  },
  dailyGrid: {
    gap: Spacing.md,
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
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  levelBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  generatedTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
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
  lockedBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
  },
  infiniteCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  infiniteInfo: {
    marginBottom: Spacing.lg,
  },
  infiniteStats: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  statChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  infiniteActions: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  refreshButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
