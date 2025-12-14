import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

export interface GameResult {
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
}

interface GameState {
  completedLevels: number[];
  levelScores: Record<number, number>;
  levelAttempts: Record<number, number>;
  levelTimes: Record<number, number>;
  allResults: GameResult[];
  soundEnabled: boolean;
  hapticEnabled: boolean;
  displayName: string;
}

interface GameContextType extends GameState {
  completeLevel: (result: GameResult) => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
  setDisplayName: (name: string) => void;
  resetProgress: () => void;
}

const initialState: GameState = {
  completedLevels: [],
  levelScores: {},
  levelAttempts: {},
  levelTimes: {},
  allResults: [],
  soundEnabled: true,
  hapticEnabled: true,
  displayName: "Player",
};

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);

  const completeLevel = useCallback((result: GameResult) => {
    setState((prev) => {
      const newCompletedLevels = result.won
        ? [...new Set([...prev.completedLevels, result.levelId])]
        : prev.completedLevels;

      const currentBest = prev.levelScores[result.levelId] ?? 0;
      const newScore =
        result.won && result.efficiency > currentBest
          ? result.efficiency
          : currentBest;

      return {
        ...prev,
        completedLevels: newCompletedLevels,
        levelScores: {
          ...prev.levelScores,
          [result.levelId]: newScore,
        },
        levelAttempts: {
          ...prev.levelAttempts,
          [result.levelId]: result.attempts,
        },
        levelTimes: {
          ...prev.levelTimes,
          [result.levelId]: result.timeElapsed,
        },
        allResults: [...prev.allResults, result],
      };
    });
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleHaptic = useCallback(() => {
    setState((prev) => ({ ...prev, hapticEnabled: !prev.hapticEnabled }));
  }, []);

  const setDisplayName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, displayName: name }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...prev,
      completedLevels: [],
      levelScores: {},
      levelAttempts: {},
      levelTimes: {},
      allResults: [],
    }));
  }, []);

  const value: GameContextType = {
    ...state,
    completeLevel,
    toggleSound,
    toggleHaptic,
    setDisplayName,
    resetProgress,
  };

  return React.createElement(GameContext.Provider, { value }, children);
}

export function useGameStore(): GameContextType {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameStore must be used within a GameProvider");
  }
  return context;
}
