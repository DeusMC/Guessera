import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type RulesRouteProp = RouteProp<RootStackParamList, "Rules">;

const LEVEL_RULES: Record<number, { rules: string[]; warning?: string }> = {
  1: {
    rules: [
      "Guess a number between 1 and 50",
      "Unlimited attempts allowed",
      "You'll be told if your guess is too high or too low",
      "This is your training ground - learn the mechanics",
    ],
  },
  2: {
    rules: [
      "Guess a number between 1 and 100",
      "You have exactly 7 attempts",
      "After each guess, you'll see the exact distance from the target",
      "Use the distance to estimate, not just direction",
    ],
  },
  3: {
    rules: [
      "Guess a number between 1 and 150",
      "You have 12 attempts",
      "No high/low feedback - only temperature hints",
      "Cold = far, Warm = closer, Hot = very close",
      "Direction is hidden - recognize patterns",
    ],
  },
  4: {
    rules: [
      "Guess a number between 1 and 256",
      "You have exactly 8 attempts",
      "Standard high/low feedback",
      "Mathematically solvable if you think correctly",
    ],
    warning: "This level is designed to reward logical thinking. Random guessing will fail.",
  },
  5: {
    rules: [
      "Guess a number between 1 and 100",
      "You have 10 attempts",
      "Feedback is intentionally inverted",
      "'Too high' actually means too low, and vice versa",
    ],
    warning: "The inversion is revealed after 3 failed attempts. Adapt quickly.",
  },
  6: {
    rules: [
      "Guess a number between 1 and 200",
      "You have 15 attempts",
      "No feedback except 'Correct' or 'Incorrect'",
      "Pure logic under information starvation",
    ],
    warning: "This is the hardest level in terms of feedback scarcity.",
  },
  7: {
    rules: [
      "Guess a number between 1 and 100",
      "You have 15 attempts",
      "After every incorrect guess, the target shifts by 1",
      "The shift direction is consistent but hidden",
      "Observe the pattern and predict movement",
    ],
  },
  8: {
    rules: [
      "Guess a number between 1 and 100",
      "You have 10 attempts",
      "All feedback is truthful EXCEPT one lie",
      "The lie could be any single response",
      "Cross-reference to detect the anomaly",
    ],
    warning: "You are warned upfront that exactly one lie exists.",
  },
  9: {
    rules: [
      "Guess a number between 1 and 300",
      "You have 30 seconds total",
      "Standard high/low feedback",
      "Speed trades accuracy - no safe play",
    ],
    warning: "The clock is your enemy. Quick decisions are better than perfect ones.",
  },
  10: {
    rules: [
      "Dynamic range starting at 1-100",
      "You have 12 attempts",
      "The game analyzes your guessing pattern",
      "If guessing logically, difficulty increases",
      "If guessing randomly, feedback narrows",
      "The game actively resists being solved",
    ],
    warning: "This is the ultimate cognitive challenge. Unpredictability is your weapon.",
  },
};

export default function RulesScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<RulesRouteProp>();
  const { level } = route.params;

  const levelRules = LEVEL_RULES[level.id] ?? { rules: [] };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View
            style={[
              styles.levelBadge,
              { backgroundColor: theme.primary },
            ]}
          >
            <ThemedText type="h3" style={{ color: "#FFF" }}>
              {level.id}
            </ThemedText>
          </View>
          <ThemedText type="h2">{level.name}</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {level.description}
          </ThemedText>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="book-open" size={18} color={theme.primary} />
            <ThemedText type="h4">Rules</ThemedText>
          </View>
          {levelRules.rules.map((rule, index) => (
            <View key={index} style={styles.ruleItem}>
              <View
                style={[styles.ruleBullet, { backgroundColor: theme.primary }]}
              />
              <ThemedText type="body">{rule}</ThemedText>
            </View>
          ))}
        </View>

        {levelRules.warning ? (
          <View
            style={[
              styles.warningBox,
              { backgroundColor: theme.warning + "20" },
            ]}
          >
            <Feather name="alert-triangle" size={18} color={theme.warning} />
            <ThemedText type="body" style={{ color: theme.warning, flex: 1 }}>
              {levelRules.warning}
            </ThemedText>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="info" size={18} color={theme.textSecondary} />
            <ThemedText type="h4">Parameters</ThemedText>
          </View>
          <View style={[styles.paramRow, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="body">Range</ThemedText>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              {level.range[0]} - {level.range[1]}
            </ThemedText>
          </View>
          <View style={[styles.paramRow, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="body">Attempts</ThemedText>
            <ThemedText type="body" style={{ fontWeight: "600" }}>
              {level.maxAttempts ?? "Unlimited"}
            </ThemedText>
          </View>
          {level.timeLimit ? (
            <View style={[styles.paramRow, { backgroundColor: theme.backgroundDefault }]}>
              <ThemedText type="body">Time Limit</ThemedText>
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {level.timeLimit} seconds
              </ThemedText>
            </View>
          ) : null}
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
    paddingTop: Spacing.xl,
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  levelBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  ruleBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing["2xl"],
  },
  paramRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
});
