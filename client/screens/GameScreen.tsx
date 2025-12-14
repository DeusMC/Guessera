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
import { Spacing, BorderRadius } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { useGameStore, GameResult } from "@/store/gameStore";

type GameRouteProp = RouteProp<RootStackParamList, "Game">;

interface GuessEntry {
  guess: number;
  feedback: string;
  distance?: number;
  color?: string;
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

function getMastermindFeedback(guess: number, target: number, range: number): { text: string; colors: string[] } {
  const distance = Math.abs(guess - target);
  const ratio = distance / range;
  const colors: string[] = [];
  
  if (ratio < 0.02) {
    colors.push("#10B981", "#10B981", "#10B981");
    return { text: "Perfect position!", colors };
  } else if (ratio < 0.1) {
    colors.push("#10B981", "#10B981", "#F59E0B");
    return { text: "Very close!", colors };
  } else if (ratio < 0.2) {
    colors.push("#10B981", "#F59E0B", "#F59E0B");
    return { text: "Getting warmer", colors };
  } else if (ratio < 0.4) {
    colors.push("#F59E0B", "#F59E0B", "#EF4444");
    return { text: "Partially right", colors };
  } else {
    colors.push("#EF4444", "#EF4444", "#EF4444");
    return { text: "Way off", colors };
  }
}

const WHEEL_OPTIONS = [
  { text: "No bonus", weight: 30 },
  { text: "Range hint", weight: 25 },
  { text: "Hot/Cold hint", weight: 20 },
  { text: "Parity hint", weight: 15 },
  { text: "Extra attempt", weight: 10 },
];

function spinWheel(): string {
  const totalWeight = WHEEL_OPTIONS.reduce((sum, opt) => sum + opt.weight, 0);
  let random = Math.random() * totalWeight;
  
  for (const option of WHEEL_OPTIONS) {
    random -= option.weight;
    if (random <= 0) return option.text;
  }
  return WHEEL_OPTIONS[0].text;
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
  const [dynamicMaxAttempts, setDynamicMaxAttempts] = useState(level.maxAttempts);
  const [simonPattern, setSimonPattern] = useState<number[]>([]);
  const [simonIndex, setSimonIndex] = useState(0);
  const [mines, setMines] = useState<number[]>([]);
  const [wheelBonus, setWheelBonus] = useState<string | null>(null);
  const [hangmanLives, setHangmanLives] = useState(6);
  const [bustThreshold, setBustThreshold] = useState<number | null>(null);
  const [mastermindColors, setMastermindColors] = useState<string[]>([]);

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
    if (level.twist === "simon") {
      const pattern = Array.from({ length: 4 }, () => 
        Math.floor(Math.random() * 4) + 1
      );
      setSimonPattern(pattern);
    }
    if (level.twist === "minesweeper") {
      const range = level.range[1] - level.range[0];
      const numMines = Math.floor(range * 0.1);
      const mineSet = new Set<number>();
      while (mineSet.size < numMines) {
        const mine = generateTarget(level.range[0], level.range[1]);
        if (mine !== targetRef.current) {
          mineSet.add(mine);
        }
      }
      setMines(Array.from(mineSet));
    }
    if (level.twist === "blackjack") {
      const buffer = Math.floor((level.range[1] - targetRef.current) * 0.3);
      setBustThreshold(targetRef.current + buffer);
    }
  }, [level.twist, level.range]);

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
      const maxAttempts = dynamicMaxAttempts ?? attempts;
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
    [guessHistory, level, navigation, completeLevel, startTime, dynamicMaxAttempts]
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
    let entryColor: string | undefined;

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

      case "simon":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          if (simonIndex < simonPattern.length) {
            const expectedDigit = simonPattern[simonIndex];
            const guessLastDigit = guess % 10;
            if (guessLastDigit === expectedDigit) {
              setSimonIndex(simonIndex + 1);
              feedbackText = `Pattern ${simonIndex + 1}/4 matched! ${guess < target ? "Too low" : "Too high"}`;
            } else {
              feedbackText = guess < target ? "Too low" : "Too high";
            }
          } else {
            feedbackText = `Bonus hint: within ${Math.ceil(distance / 5) * 5}! ${guess < target ? "Go higher" : "Go lower"}`;
          }
          color = theme.info;
        }
        break;

      case "mastermind":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
          setMastermindColors(["#10B981", "#10B981", "#10B981"]);
        } else {
          const mm = getMastermindFeedback(guess, target, range);
          feedbackText = mm.text;
          setMastermindColors(mm.colors);
          entryColor = mm.colors[0];
          color = mm.colors[0];
        }
        break;

      case "hangman":
        if (guess === target) {
          feedbackText = "Correct! You survived!";
          color = theme.success;
        } else {
          const newLives = hangmanLives - 1;
          setHangmanLives(newLives);
          if (newLives <= 0) {
            feedbackText = "Game Over!";
            color = theme.error;
            setTimeout(() => handleGameOver(false), 500);
          } else {
            feedbackText = `${newLives} lives left. ${guess < target ? "Too low" : "Too high"}`;
            color = theme.warning;
          }
        }
        break;

      case "blackjack":
        if (guess === target) {
          feedbackText = "Blackjack! Perfect!";
          color = theme.success;
        } else if (bustThreshold && guess > bustThreshold) {
          feedbackText = "BUST! You went too high!";
          color = theme.error;
          setTimeout(() => handleGameOver(false), 500);
        } else if (guess > target) {
          feedbackText = "Risky! Getting close to bust...";
          color = theme.warning;
        } else {
          const gap = target - guess;
          if (gap < 10) {
            feedbackText = "Hot hand! Very close!";
            color = theme.success;
          } else {
            feedbackText = "Safe. Go higher.";
            color = theme.info;
          }
        }
        break;

      case "minesweeper":
        if (guess === target) {
          feedbackText = "Safe! You found it!";
          color = theme.success;
        } else if (mines.includes(guess)) {
          feedbackText = "BOOM! You hit a mine!";
          color = theme.error;
          setTimeout(() => handleGameOver(false), 500);
        } else {
          const nearbyMines = mines.filter(m => Math.abs(m - guess) <= 10).length;
          if (nearbyMines > 0) {
            feedbackText = `${nearbyMines} mine${nearbyMines > 1 ? "s" : ""} nearby! ${guess < target ? "↑" : "↓"}`;
            color = theme.warning;
          } else {
            feedbackText = `Clear zone. ${guess < target ? "Go higher" : "Go lower"}`;
            color = theme.info;
          }
        }
        break;

      case "wheel":
        if (guess === target) {
          feedbackText = "Correct!";
          color = theme.success;
        } else {
          const bonus = spinWheel();
          setWheelBonus(bonus);
          let bonusText = "";
          
          switch (bonus) {
            case "Range hint":
              const third = Math.floor(range / 3);
              if (target <= level.range[0] + third) bonusText = " (lower third)";
              else if (target >= level.range[1] - third) bonusText = " (upper third)";
              else bonusText = " (middle third)";
              break;
            case "Hot/Cold hint":
              bonusText = distance < 15 ? " (HOT!)" : distance < 30 ? " (warm)" : " (cold)";
              break;
            case "Parity hint":
              bonusText = target % 2 === 0 ? " (target is even)" : " (target is odd)";
              break;
            case "Extra attempt":
              if (dynamicMaxAttempts) {
                setDynamicMaxAttempts(dynamicMaxAttempts + 1);
              }
              bonusText = " (+1 attempt!)";
              break;
          }
          
          feedbackText = `${guess < target ? "Too low" : "Too high"}${bonusText}`;
          color = theme.info;
        }
        break;

      default:
        feedbackText = guess === target ? "Correct!" : guess < target ? "Too low" : "Too high";
        color = guess === target ? theme.success : theme.info;
    }

    const entry: GuessEntry = { guess, feedback: feedbackText, distance, color: entryColor };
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

      if (dynamicMaxAttempts && guessHistory.length + 1 >= dynamicMaxAttempts) {
        handleGameOver(false);
      }
    }
  }, [input, level, guessHistory, theme, reverseRevealed, lieUsed, lieIndex, movingDirection, triggerHaptic, handleGameOver, shakeValue, pulseValue, simonIndex, simonPattern, hangmanLives, bustThreshold, mines, dynamicMaxAttempts]);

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
  const attemptsLeft = dynamicMaxAttempts ? dynamicMaxAttempts - attemptsUsed : null;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Pressable onPress={handleBack} hitSlop={8}>
          <Feather name="x" size={24} color={theme.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <ThemedText type="h4" numberOfLines={1}>Level {level.id}: {level.name}</ThemedText>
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

      {level.twist === "hangman" ? (
        <View style={[styles.warningBanner, { backgroundColor: theme.error + "20" }]}>
          <Feather name="heart" size={16} color={theme.error} />
          <ThemedText type="small" style={{ color: theme.error }}>
            Lives remaining: {hangmanLives}
          </ThemedText>
        </View>
      ) : null}

      {level.twist === "simon" && simonPattern.length > 0 ? (
        <View style={[styles.warningBanner, { backgroundColor: theme.primary + "20" }]}>
          <Feather name="repeat" size={16} color={theme.primary} />
          <ThemedText type="small" style={{ color: theme.primary }}>
            Pattern: {simonPattern.join(" - ")} (match last digit)
          </ThemedText>
        </View>
      ) : null}

      {level.twist === "mastermind" && mastermindColors.length > 0 ? (
        <View style={[styles.mastermindPegs]}>
          {mastermindColors.map((c, i) => (
            <View key={i} style={[styles.peg, { backgroundColor: c }]} />
          ))}
        </View>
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
              <ThemedText type="small" style={{ color: entry.color || theme.textSecondary }}>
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
    paddingHorizontal: Spacing.sm,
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
  mastermindPegs: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  peg: {
    width: 20,
    height: 20,
    borderRadius: 10,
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
