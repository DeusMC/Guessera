import React, { useState } from "react";
import { View, StyleSheet, Switch, Alert, TextInput, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useGameStore } from "@/store/gameStore";

function SettingRow({
  icon,
  label,
  value,
  onToggle,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: boolean;
  onToggle: () => void;
}) {
  const { theme } = useTheme();

  return (
    <View style={[styles.settingRow, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.settingLeft}>
        <Feather name={icon} size={20} color={theme.primary} />
        <ThemedText type="body">{label}</ThemedText>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: theme.backgroundTertiary, true: theme.primary }}
        thumbColor="#FFF"
      />
    </View>
  );
}

export default function ProfileScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const {
    displayName,
    soundEnabled,
    hapticEnabled,
    completedLevels,
    levelScores,
    toggleSound,
    toggleHaptic,
    setDisplayName,
    resetProgress,
  } = useGameStore();

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(displayName);

  const avgScore =
    Object.values(levelScores).length > 0
      ? Math.round(
          Object.values(levelScores).reduce((a, b) => a + b, 0) /
            Object.values(levelScores).length
        )
      : 0;

  const handleResetProgress = () => {
    Alert.alert(
      "Reset Progress",
      "Are you sure you want to reset all your progress? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            resetProgress();
          },
        },
      ]
    );
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setDisplayName(tempName.trim());
    }
    setEditingName(false);
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
      >
        <View style={styles.header}>
          <ThemedText type="h1">Profile</ThemedText>
        </View>

        <View style={[styles.profileCard, { backgroundColor: theme.backgroundDefault }]}>
          <View
            style={[styles.avatarContainer, { backgroundColor: theme.primary + "20" }]}
          >
            <Feather name="user" size={40} color={theme.primary} />
          </View>
          {editingName ? (
            <View style={styles.nameEditContainer}>
              <TextInput
                style={[
                  styles.nameInput,
                  {
                    color: theme.text,
                    borderColor: theme.primary,
                    backgroundColor: theme.backgroundRoot,
                  },
                ]}
                value={tempName}
                onChangeText={setTempName}
                onBlur={handleSaveName}
                onSubmitEditing={handleSaveName}
                autoFocus
                selectTextOnFocus
                maxLength={20}
              />
            </View>
          ) : (
            <Pressable
              style={styles.nameContainer}
              onPress={() => {
                setTempName(displayName);
                setEditingName(true);
              }}
            >
              <ThemedText type="h2">{displayName}</ThemedText>
              <Feather name="edit-2" size={16} color={theme.textSecondary} />
            </Pressable>
          )}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText type="h3" style={{ color: theme.primary }}>
                {completedLevels.length}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Levels
              </ThemedText>
            </View>
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <ThemedText type="h3" style={{ color: theme.success }}>
                {avgScore}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Avg Score
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Preferences
          </ThemedText>
          <View style={styles.settingsList}>
            <SettingRow
              icon="volume-2"
              label="Sound Effects"
              value={soundEnabled}
              onToggle={toggleSound}
            />
            <SettingRow
              icon="smartphone"
              label="Haptic Feedback"
              value={hapticEnabled}
              onToggle={toggleHaptic}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Data
          </ThemedText>
          <Button onPress={handleResetProgress} style={styles.dangerButton}>
            Reset All Progress
          </Button>
        </View>

        <View style={styles.footer}>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Guess the Number v1.0
          </ThemedText>
        </View>
      </KeyboardAwareScrollViewCompat>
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
  profileCard: {
    padding: Spacing["2xl"],
    borderRadius: BorderRadius.xl,
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  nameEditContainer: {
    marginBottom: Spacing.lg,
    width: "100%",
    paddingHorizontal: Spacing.xl,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: "600",
    textAlign: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing["2xl"],
  },
  statItem: {
    alignItems: "center",
  },
  divider: {
    width: 1,
    height: 40,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  settingsList: {
    gap: Spacing.sm,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  dangerButton: {
    backgroundColor: "#EF4444",
  },
  footer: {
    alignItems: "center",
    marginTop: Spacing["2xl"],
  },
});
