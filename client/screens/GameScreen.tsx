import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RootStackParamList, LevelConfig } from "@/navigation/RootStackNavigator";
import { useGameStore, GameResult } from "@/store/gameStore";

type GameRouteProp = RouteProp<RootStackParamList, "Game">;

interface GuessEntry {
  guess: number;
  feedback: string;
  distance?: number;
}

function generateTarget(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getTemperatureFeedback(distance: number, range: number): { text: string; color: string } {
  const ratio = distance / range;
  if (ratio < 0.05) return { text: "HOT!", color: "#EF4444" };
  if (ratio < 0.15) return { text: "Warm", color: "#F59E0B" };
  if (ratio < 0.3) return { text: "Cool", color: "#3B82F6" };
  return { text: "Cold", color: "#60A5FA" };
}

export default function GameScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<GameRouteProp>();
  const { level } = route.params;
  const { completeLevel, hapticEnabled } = useGameStore();

  const [input, setInput] = useState("");
  const [guessHistory, setGuessHistory] = useState<GuessEntry[]>([]);
  const [feedback, setFeedback] = useState<string>("");
  const [feedbackColor, setFeedbackColor] = useState(theme.text);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(level.timeLimit ?? 0);
  const [startTime] = useState(Date.now());
  const [reverseRevealed, setReverseRevealed] = useState(false);
  const [lieUsed, setLieUsed] = useState(false);
  const [lieIndex, setLieIndex] = useState(-1);
  const [movingDirection, setMovingDirection] = useState(Math.random() > 0.5 ? 1 : -1);

  const targetRef = useRef(generateTarget(level.range[0], level.range[1]));
  const inputRef = useRef<TextInput>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const shakeValue = useSharedValue(0);
  const pulseValue = useSharedValue(1);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeValue.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseValue.value }],
  }));

  useEffect(() => {
    if (level.twist === "deception") {
      setLieIndex(Math.floor(Math.random() * 8) + 1);
    }
  }, [level.twist]);

  useEffect(() => {
    if (level.timeLimit && !gameOver) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleGameOver(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [level.timeLimit, gameOver]);

  const handleGameOver = useCallback(
    (won: boolean) => {
      setGameOver(true);
      if (timerRef.current) clearInterval(timerRef.current);

      const timeElapsed = (Date.now() - startTime) / 1000;
      const attempts = guessHistory.length + (won ? 1 : 0);
      const maxAttempts = level.maxAttempts ?? attempts;
      const efficiency = won
        ? Math.round(((maxAttempts - attempts + 1) / maxAttempts) * 100)
        : 0;

      const result: GameResult = {
        levelId: level.id,
        won,
        attempts,
        timeElapsed,
        targetNumber: targetRef.current,
        guessHistory: [...guessHistory],
        efficiency,
      };

      completeLevel(result);

      setTimeout(() => {
        navigation.replace("PostGame", { result, level });
      }, 500);
    },
    [guessHistory, level, navigation, completeLevel, startTime]
  );

  const triggerHaptic = useCallback(
    (type: "success" | "error" | "warning" | "light") => {
      if (!hapticEnabled) return;
      switch (type) {
        case "success":
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case "error":
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
        case "warning":
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case "light":
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
      }
    },
    [hapticEnabled]
  );

  const processGuess = useCallback(() => {
    const guess = parseInt(input, 10);
    if (isNaN(guess) || guess < level.range[0] || guess > level.range[1]) {
      triggerHaptic("error");
      shakeValue.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      return;
    }

    let target = targetRef.current;
    const distance = Math.abs(guess - target);
    const range = level.range[1] - level.range[0];
    let feedbackText = "";
    let color = theme.text;

    const attemptNumber = guessHistory.length + 1;

    switch (level.twist) {
      case "standard":
      case "binary":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else if (guess < target) {
          feedbackText = "Too low";
          color = theme.info;
        } else {
          feedbackText = "Too high";
          color = theme.info;
        }
        break;

      case "distance":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          feedbackText = `You are ${distance} away`;
          color = distance < 10 ? theme.warning : theme.info;
        }
        break;

      case "temperature":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          const temp = getTemperatureFeedback(distance, range);
          feedbackText = temp.text;
          color = temp.color;
        }
        break;

      case "reverse":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          const isLow = guess < target;
          if (!reverseRevealed && attemptNumber <= 3) {
            feedbackText = isLow ? "Too high" : "Too low";
          } else {
            feedbackText = isLow ? "Too low" : "Too high";
          }
          color = theme.info;

          if (attemptNumber === 3 && !reverseRevealed) {
            setReverseRevealed(true);
          }
        }
        break;

      case "silent":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          feedbackText = "Incorrect";
          color = theme.error;
        }
        break;

      case "moving":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          if (guess < target) {
            feedbackText = "Too low";
          } else {
            feedbackText = "Too high";
          }
          color = theme.info;

          let newTarget = target + movingDirection;
          if (newTarget < level.range[0] || newTarget > level.range[1]) {
            setMovingDirection(-movingDirection);
            newTarget = target - movingDirection;
          }
          targetRef.current = newTarget;
        }
        break;

      case "deception":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          const isLow = guess < target;
          const shouldLie = !lieUsed && attemptNumber === lieIndex;

          if (shouldLie) {
            feedbackText = isLow ? "Too high" : "Too low";
            setLieUsed(true);
          } else {
            feedbackText = isLow ? "Too low" : "Too high";
          }
          color = theme.info;
        }
        break;

      case "timed":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else if (guess < target) {
          feedbackText = "Too low";
          color = theme.info;
        } else {
          feedbackText = "Too high";
          color = theme.info;
        }
        break;

      case "adaptive":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          const recentGuesses = guessHistory.slice(-3).map((g) => g.guess);
          const isUsingBinarySearch =
            recentGuesses.length >= 2 &&
            Math.abs(recentGuesses[recentGuesses.length - 1] - guess) <
              Math.abs(recentGuesses[0] - recentGuesses[recentGuesses.length - 1]) * 0.6;

          if (isUsingBinarySearch && Math.random() > 0.5) {
            feedbackText = distance < 20 ? "Getting closer..." : "Far away";
          } else {
            feedbackText = guess < target ? "Too low" : "Too high";
          }
          color = theme.info;
        }
        break;

      default:
        feedbackText = guess === target ? "Correct!" : guess < target ? "Too low" : "Too high";
        color = guess === target ? theme.success : theme.info;
    }

    const entry: GuessEntry = { guess, feedback: feedbackText, distance };
    setGuessHistory((prev) => [entry, ...prev]);
    setFeedback(feedbackText);
    setFeedbackColor(color);
    setInput("");

    if (guess === target) {
      triggerHaptic("success");
      pulseValue.value = withSequence(
        withSpring(1.2),
        withSpring(1)
      );
      handleGameOver(true);
    } else {
      const isClose = distance < range * 0.1;
      triggerHaptic(isClose ? "warning" : "light");

      if (isClose) {
        pulseValue.value = withSequence(
          withSpring(1.05),
          withSpring(1)
        );
      }

      if (level.maxAttempts && guessHistory.length + 1 >= level.maxAttempts) {
        handleGameOver(false);
      }
    }
  }, [input, level, guessHistory, theme, reverseRevealed, lieUsed, lieIndex, movingDirection, triggerHaptic, handleGameOver, shakeValue, pulseValue]);

  const handleBack = () => {
    if (guessHistory.length > 0 && !gameOver) {
      Alert.alert("Leave Game?", "Your progress will be lost.", [
        { text: "Stay", style: "cancel" },
        { text: "Leave", style: "destructive", onPress: () => navigation.goBack() },
      ]);
    } else {
      navigation.goBack();
    }
  };

  const attemptsUsed = guessHistory.length;
  const attemptsLeft = level.maxAttempts ? level.maxAttempts - attemptsUsed : null;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} hitSlop={8}>
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <ThemedText type="h4">Level {level.id}: {level.name}</ThemedText>
        </View>
        <View style={styles.headerRight}>
          {level.timeLimit ? (
            <View style={[styles.timerBadge, { backgroundColor: timeLeft < 10 ? theme.error : theme.primary }]}>
              <Feather name="clock" size={14} color="#FFF" />
              <ThemedText type="small" style={{ color: "#FFF", fontWeight: "600" }}>
                {timeLeft}s
              </ThemedText>
            </View>
          ) : attemptsLeft !== null ? (
            <View style={[styles.attemptsBadge, { backgroundColor: theme.backgroundSecondary }]}>
              <ThemedText type="small" style={{ fontWeight: "600" }}>
                {attemptsLeft} left
              </ThemedText>
            </View>
          ) : null}
        </View>
      </View>

      {level.twist === "deception" ? (
        <View style={[styles.warningBanner, { backgroundColor: theme.warning + "20" }]}>
          <Feather name="alert-triangle" size={16} color={theme.warning} />
          <ThemedText type="small" style={{ color: theme.warning }}>
            Warning: One lie exists in feedback
          </ThemedText>
        </View>
      ) : null}

      {level.twist === "reverse" && reverseRevealed ? (
        <Animated.View
          entering={FadeIn}
          style={[styles.warningBanner, { backgroundColor: theme.secondary + "20" }]}
        >
          <Feather name="refresh-cw" size={16} color={theme.secondary} />
          <ThemedText type="small" style={{ color: theme.secondary }}>
            Revelation: Feedback was inverted!
          </ThemedText>
        </Animated.View>
      ) : null}

      <View style={styles.mainContent}>
        <View style={styles.rangeInfo}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Pick a number between
          </ThemedText>
          <ThemedText type="h2">
            {level.range[0]} - {level.range[1]}
          </ThemedText>
        </View>

        <Animated.View style={[styles.inputContainer, shakeStyle]}>
          <TextInput
            ref={inputRef}
            style={[
              styles.input,
              {
                color: theme.text,
                borderColor: feedback ? feedbackColor : theme.border,
                backgroundColor: theme.backgroundDefault,
              },
            ]}
            value={input}
            onChangeText={setInput}
            keyboardType="number-pad"
            placeholder="?"
            placeholderTextColor={theme.textSecondary}
            editable={!gameOver}
            maxLength={4}
          />
        </Animated.View>

        <Animated.View style={pulseStyle}>
          {feedback ? (
            <Animated.View entering={FadeIn} exiting={FadeOut}>
              <ThemedText type="h3" style={[styles.feedback, { color: feedbackColor }]}>
                {feedback}
              </ThemedText>
            </Animated.View>
          ) : (
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              Make your guess
            </ThemedText>
          )}
        </Animated.View>

        <Button
          onPress={processGuess}
          disabled={gameOver || !input.trim()}
          style={styles.submitButton}
        >
          Submit Guess
        </Button>
      </View>

      <View style={[styles.historyContainer, { paddingBottom: insets.bottom + Spacing.lg }]}>
        <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>
          Previous Guesses ({attemptsUsed})
        </ThemedText>
        <ScrollView
          style={styles.historyScroll}
          showsVerticalScrollIndicator={false}
        >
          {guessHistory.map((entry, index) => (
            <View
              key={index}
              style={[
                styles.historyItem,
                {
                  backgroundColor:
                    index % 2 === 0 ? theme.backgroundDefault : theme.backgroundSecondary,
                },
              ]}
            >
              <ThemedText type="body" style={{ fontWeight: "600" }}>
                {entry.guess}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {entry.feedback}
              </ThemedText>
            </View>
          ))}
        </ScrollView>
      </View>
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
    paddingBottom: Spacing.md,
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerRight: {
    minWidth: 60,
    alignItems: "flex-end",
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  attemptsBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  warningBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  mainContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  rangeInfo: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  inputContainer: {
    width: "100%",
    marginBottom: Spacing.xl,
  },
  input: {
    height: 80,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
    fontSize: 40,
    fontWeight: "700",
    textAlign: "center",
  },
  feedback: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  submitButton: {
    width: "100%",
    maxWidth: 300,
  },
  historyContainer: {
    maxHeight: 200,
    paddingHorizontal: Spacing.xl,
  },
  historyScroll: {
    flex: 1,
  },
  historyItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
  },
});
