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

const LEVEL_RULES: Record<string, { rules: string[]; warning?: string }> = {
  standard: {
    rules: [
      "Guess a number within the given range",
      "Unlimited attempts allowed",
      "You'll be told if your guess is too high or too low",
      "This is your training ground - learn the mechanics",
    ],
  },
  distance: {
    rules: [
      "After each guess, you'll see the exact distance from the target",
      "Use the distance to estimate, not just direction",
      "Limited attempts - make each guess count",
    ],
  },
  temperature: {
    rules: [
      "No high/low feedback - only temperature hints",
      "Cold = far, Warm = closer, Hot = very close",
      "Direction is hidden - recognize patterns",
    ],
  },
  binary: {
    rules: [
      "Standard high/low feedback",
      "Limited attempts for a large range",
      "Mathematically solvable if you think correctly",
    ],
    warning: "This level is designed to reward logical thinking. Random guessing will fail.",
  },
  reverse: {
    rules: [
      "Feedback is intentionally inverted",
      "'Too high' actually means too low, and vice versa",
      "The inversion is revealed after 3 failed attempts",
    ],
    warning: "Adapt quickly once the truth is revealed.",
  },
  silent: {
    rules: [
      "No feedback except 'Correct' or 'Incorrect'",
      "Pure logic under information starvation",
      "Binary search still works, but you need perfect execution",
    ],
    warning: "This is the hardest level in terms of feedback scarcity.",
  },
  moving: {
    rules: [
      "After every incorrect guess, the target shifts by 1",
      "The shift direction is consistent but hidden",
      "Observe the pattern and predict movement",
    ],
  },
  deception: {
    rules: [
      "All feedback is truthful EXCEPT one lie",
      "The lie could be any single response",
      "Cross-reference to detect the anomaly",
    ],
    warning: "You are warned upfront that exactly one lie exists.",
  },
  timed: {
    rules: [
      "Race against the clock",
      "Standard high/low feedback",
      "Speed trades accuracy - no safe play",
    ],
    warning: "The clock is your enemy. Quick decisions are better than perfect ones.",
  },
  adaptive: {
    rules: [
      "The game analyzes your guessing pattern",
      "If guessing logically, difficulty increases",
      "If guessing randomly, feedback narrows",
    ],
    warning: "This is the ultimate cognitive challenge. Unpredictability is your weapon.",
  },
  simon: {
    rules: [
      "A pattern of 4 digits is shown at the start",
      "Match the pattern with your guess's last digit to earn bonus hints",
      "After matching all 4, you get precise distance hints",
      "Based on the classic memory game Simon Says",
    ],
  },
  mastermind: {
    rules: [
      "Instead of high/low, you get colored pegs",
      "Green = very close, Orange = getting there, Red = far off",
      "3 pegs show your proximity - decode the colors",
      "Based on the classic code-breaking game Mastermind",
    ],
  },
  hangman: {
    rules: [
      "You have 6 lives (wrong guesses)",
      "Standard high/low feedback",
      "Each wrong guess costs one life",
      "Run out of lives and you lose - just like Hangman",
    ],
    warning: "Every wrong guess brings you closer to defeat.",
  },
  blackjack: {
    rules: [
      "Guess as close to the target as possible",
      "Going too far above the target causes you to BUST",
      "Lower guesses are safe but won't win",
      "Based on the card game Blackjack - don't go over!",
    ],
    warning: "High risk, high reward. The bust threshold is hidden.",
  },
  minesweeper: {
    rules: [
      "Hidden mines are scattered in the number range",
      "Guessing a mine ends the game immediately",
      "Nearby mines are warned: '2 mines nearby'",
      "Based on the classic puzzle game Minesweeper",
    ],
    warning: "Some numbers are dangerous. Proceed with caution.",
  },
  wheel: {
    rules: [
      "After each guess, spin the Wheel of Fortune",
      "Bonuses include: range hints, parity hints, extra attempts",
      "Sometimes you get nothing - luck plays a role",
      "Based on the TV game show Wheel of Fortune",
    ],
  },
};

export default function RulesScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute<RulesRouteProp>();
  const { level } = route.params;

  const levelRules = LEVEL_RULES[level.twist] ?? {
    rules: [
      "A unique procedurally generated challenge",
      "Rules may combine multiple mechanics",
      "Expect the unexpected",
    ],
  };

  const isGenerated = "isGenerated" in level && level.isGenerated;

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
              { backgroundColor: isGenerated ? theme.secondary : theme.primary },
            ]}
          >
            {isGenerated ? (
              <Feather name="zap" size={24} color="#FFF" />
            ) : (
              <ThemedText type="h3" style={{ color: "#FFF" }}>
                {level.id}
              </ThemedText>
            )}
          </View>
          <ThemedText type="h2">{level.name}</ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {level.description}
          </ThemedText>
          {isGenerated ? (
            <View style={[styles.generatedTag, { backgroundColor: theme.secondary + "20" }]}>
              <Feather name="cpu" size={14} color={theme.secondary} />
              <ThemedText type="small" style={{ color: theme.secondary }}>
                Procedurally Generated
              </ThemedText>
            </View>
          ) : null}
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

        {"modifiers" in level && level.modifiers && level.modifiers.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="layers" size={18} color={theme.secondary} />
              <ThemedText type="h4">Active Modifiers</ThemedText>
            </View>
            <View style={styles.modifiersList}>
              {level.modifiers.map((mod: string, index: number) => (
                <View
                  key={index}
                  style={[styles.modifierChip, { backgroundColor: theme.secondary + "20" }]}
                >
                  <ThemedText type="small" style={{ color: theme.secondary }}>
                    {mod}
                  </ThemedText>
                </View>
              ))}
            </View>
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
  generatedTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.md,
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
  modifiersList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  modifierChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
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
