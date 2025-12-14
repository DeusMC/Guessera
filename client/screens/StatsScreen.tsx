import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useGameStore } from "@/store/gameStore";

const LEVEL_NAMES = [
  "Classic",
  "Precision",
  "Hot & Cold",
  "Binary",
  "Reverse",
  "Silent",
  "Moving",
  "Deception",
  "Speed",
  "Adaptive",
];

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
  color: string;
}) {
  const { theme } = useTheme();

  return (
    <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.iconContainer, { backgroundColor: color + "20" }]}>
        <Feather name={icon} size={20} color={color} />
      </View>
      <ThemedText type="h2">{value}</ThemedText>
      <ThemedText type="small" style={{ color: theme.textSecondary }}>
        {label}
      </ThemedText>
    </View>
  );
}

function LevelStatRow({
  levelId,
  name,
  score,
  attempts,
  time,
}: {
  levelId: number;
  name: string;
  score: number | undefined;
  attempts: number | undefined;
  time: number | undefined;
}) {
  const { theme } = useTheme();
  const completed = score !== undefined && score > 0;

  return (
    <View
      style={[
        styles.levelRow,
        { backgroundColor: theme.backgroundDefault, opacity: completed ? 1 : 0.6 },
      ]}
    >
      <View style={styles.levelInfo}>
        <View
          style={[
            styles.levelBadge,
            { backgroundColor: completed ? theme.primary : theme.textSecondary },
          ]}
        >
          <ThemedText type="small" style={{ color: "#FFF", fontWeight: "700" }}>
            {levelId}
          </ThemedText>
        </View>
        <ThemedText type="body">{name}</ThemedText>
      </View>
      <View style={styles.levelStats}>
        {completed ? (
          <>
            <View style={styles.statItem}>
              <Feather name="award" size={14} color={theme.success} />
              <ThemedText type="small" style={{ color: theme.success }}>
                {score}
              </ThemedText>
            </View>
            {attempts !== undefined ? (
              <View style={styles.statItem}>
                <Feather name="hash" size={14} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {attempts}
                </ThemedText>
              </View>
            ) : null}
            {time !== undefined && time > 0 ? (
              <View style={styles.statItem}>
                <Feather name="clock" size={14} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {Math.round(time)}s
                </ThemedText>
              </View>
            ) : null}
          </>
        ) : (
          <Feather name="lock" size={16} color={theme.textSecondary} />
        )}
      </View>
    </View>
  );
}

export default function StatsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const { completedLevels, levelScores, levelAttempts, levelTimes, allResults } =
    useGameStore();

  const totalGames = allResults.length;
  const totalWins = allResults.filter((r) => r.won).length;
  const winRate = totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0;
  const avgEfficiency =
    totalWins > 0
      ? Math.round(
          allResults
            .filter((r) => r.won)
            .reduce((sum, r) => sum + r.efficiency, 0) / totalWins
        )
      : 0;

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
          <ThemedText type="h1">Your Progress</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Track your cognitive growth
          </ThemedText>
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            icon="check-circle"
            label="Completed"
            value={`${completedLevels.length}/10`}
            color={theme.success}
          />
          <StatCard
            icon="percent"
            label="Win Rate"
            value={`${winRate}%`}
            color={theme.primary}
          />
          <StatCard
            icon="zap"
            label="Avg Score"
            value={`${avgEfficiency}`}
            color={theme.warning}
          />
          <StatCard
            icon="activity"
            label="Games"
            value={`${totalGames}`}
            color={theme.secondary}
          />
        </View>

        <View style={styles.section}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Level Breakdown
          </ThemedText>
          <View style={styles.levelsList}>
            {LEVEL_NAMES.map((name, index) => (
              <LevelStatRow
                key={index + 1}
                levelId={index + 1}
                name={name}
                score={levelScores[index + 1]}
                attempts={levelAttempts[index + 1]}
                time={levelTimes[index + 1]}
              />
            ))}
          </View>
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
    gap: Spacing.xs,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  levelsList: {
    gap: Spacing.sm,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  levelInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  levelBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  levelStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
});
