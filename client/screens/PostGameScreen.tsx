import React from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type PostGameRouteProp = RouteProp<RootStackParamList, "PostGame">;

const LEVEL_INSIGHTS: Record<number, { why: string; tip: string }> = {
  1: {
    why: "This baseline level has no constraints to test your understanding of the basic mechanics.",
    tip: "Binary search is your friend: always guess the middle of the remaining range.",
  },
  2: {
    why: "Precision mode forces you to think in terms of distance rather than direction.",
    tip: "Use the distance feedback to narrow down systematically. Each guess should halve your uncertainty.",
  },
  3: {
    why: "Without direction hints, you must detect patterns in temperature changes.",
    tip: "Track whether feedback gets hotter or colder to infer direction. Two guesses reveal a lot.",
  },
  4: {
    why: "With 256 possibilities and only 8 guesses, random guessing fails 100% of the time.",
    tip: "Binary search solves this perfectly: 2^8 = 256. Start at 128, then 64 or 192, etc.",
  },
  5: {
    why: "Inverted feedback tests your ability to adapt when assumptions break.",
    tip: "Once revealed, mentally flip every feedback. The first 3 guesses gather intel.",
  },
  6: {
    why: "No information except correct/incorrect is extreme information starvation.",
    tip: "Binary search still works, but you need perfect execution with no margin for error.",
  },
  7: {
    why: "A moving target breaks all static strategies and rewards observation.",
    tip: "Notice the pattern: the target moves consistently. Predict where it will be, not where it was.",
  },
  8: {
    why: "One lie creates doubt in all feedback. You must detect the anomaly.",
    tip: "Cross-reference feedback. If one response contradicts the pattern, it's likely the lie.",
  },
  9: {
    why: "Time pressure forces speed-accuracy tradeoffs and tests decision-making under stress.",
    tip: "Don't overthink. Quick binary search is better than slow perfect analysis.",
  },
  10: {
    why: "The adaptive AI actively resists your strategy, making patterns temporary.",
    tip: "Vary your approach. Unpredictability beats consistency when facing an adaptive opponent.",
  },
};

export default function PostGameScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<PostGameRouteProp>();
  const { result, level } = route.params;

  const insight = LEVEL_INSIGHTS[level.id] ?? { why: "", tip: "" };

  const handleRetry = () => {
    navigation.replace("Game", { level });
  };

  const handleNext = () => {
    if (result.won && level.id < 10) {
      const nextLevel = { ...level, id: level.id + 1 };
      navigation.replace("Game", { level: nextLevel });
    } else {
      navigation.navigate("Main");
    }
  };

  const handleClose = () => {
    navigation.navigate("Main");
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleClose} hitSlop={8}>
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
        <ThemedText type="h4">
          {result.won ? "Level Complete" : "Level Failed"}
        </ThemedText>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.delay(100)} style={styles.resultSection}>
          <View
            style={[
              styles.resultIcon,
              { backgroundColor: result.won ? theme.success + "20" : theme.error + "20" },
            ]}
          >
            <Feather
              name={result.won ? "check-circle" : "x-circle"}
              size={48}
              color={result.won ? theme.success : theme.error}
            />
          </View>
          <ThemedText type="h1" style={styles.resultTitle}>
            {result.won ? "Victory!" : "Defeat"}
          </ThemedText>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            The number was {result.targetNumber}
          </ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200)} style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="hash" size={20} color={theme.primary} />
            <ThemedText type="h3">{result.attempts}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Attempts
            </ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="clock" size={20} color={theme.warning} />
            <ThemedText type="h3">{Math.round(result.timeElapsed)}s</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Time
            </ThemedText>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
            <Feather name="zap" size={20} color={theme.success} />
            <ThemedText type="h3">{result.efficiency}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Efficiency
            </ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(300)}>
          <View style={[styles.insightCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.insightHeader}>
              <Feather name="help-circle" size={18} color={theme.secondary} />
              <ThemedText type="h4">Why This Was Hard</ThemedText>
            </View>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {insight.why}
            </ThemedText>
          </View>

          <View style={[styles.insightCard, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.insightHeader}>
              <Feather name="zap" size={18} color={theme.accent} />
              <ThemedText type="h4">Strategy Tip</ThemedText>
            </View>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {insight.tip}
            </ThemedText>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(400)} style={styles.historySection}>
          <ThemedText type="h4" style={styles.historyTitle}>
            Guess History
          </ThemedText>
          {result.guessHistory.slice().reverse().map((entry, index) => (
            <View
              key={index}
              style={[
                styles.historyItem,
                { backgroundColor: theme.backgroundDefault },
              ]}
            >
              <View style={styles.historyLeft}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  #{index + 1}
                </ThemedText>
                <ThemedText type="body" style={{ fontWeight: "600" }}>
                  {entry.guess}
                </ThemedText>
              </View>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {entry.feedback}
              </ThemedText>
            </View>
          ))}
        </Animated.View>

        <View style={styles.actions}>
          <Button onPress={handleRetry} style={styles.secondaryButton}>
            Retry Level
          </Button>
          {result.won && level.id < 10 ? (
            <Button onPress={handleNext}>Next Level</Button>
          ) : (
            <Button onPress={handleClose}>Back to Levels</Button>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  resultSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  resultIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  resultTitle: {
    marginBottom: Spacing.xs,
  },
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.xs,
  },
  insightCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  insightHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  historySection: {
    marginTop: Spacing.lg,
    marginBottom: Spacing["2xl"],
  },
  historyTitle: {
    marginBottom: Spacing.md,
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
  historyLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  actions: {
    gap: Spacing.md,
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#2563EB",
  },
});
