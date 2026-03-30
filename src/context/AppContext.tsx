import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { generateId } from "../utils/helpers";
import type { AppSettings, AppStats, Decision } from "../types/app";

interface AppContextValue {
  decisions: Decision[];
  settings: AppSettings;
  stats: AppStats;
  isHydrated: boolean;
  addDecision: (decision: Omit<Decision, "id" | "createdAt">) => Decision;
  addSampleDecision: () => void;
  deleteDecision: (id: string) => void;
  updateDecision: (id: string, updates: Partial<Decision>) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  completeOnboarding: () => void;
  resetAllData: () => Promise<void>;
}

const STORAGE_KEYS = {
  decisions: "clarity_decisions",
  settings: "clarity_settings",
} as const;

const defaultSettings: AppSettings = {
  hapticFeedback: true,
  animations: true,
  onboardingComplete: false,
};

const initialSampleDecisions = (): Decision[] => [
  {
    id: generateId(),
    title: "Choose a new job offer",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    options: [
      {
        id: generateId(),
        name: "Stay",
        weight: 3,
        pros: [],
        cons: [],
      },
      {
        id: generateId(),
        name: "Move",
        weight: 4,
        pros: [],
        cons: [],
      },
    ],
    result: {
      winningOption: "Move",
      winningPercentage: 64,
      losingPercentage: 36,
      emotionalScore: 41,
      logicalScore: 59,
      confidence: 82,
    },
  },
  {
    id: generateId(),
    title: "Weekend plan",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    options: [
      {
        id: generateId(),
        name: "Trip",
        weight: 4,
        pros: [],
        cons: [],
      },
      {
        id: generateId(),
        name: "Stay home",
        weight: 2,
        pros: [],
        cons: [],
      },
    ],
    result: {
      winningOption: "Trip",
      winningPercentage: 71,
      losingPercentage: 29,
      emotionalScore: 62,
      logicalScore: 38,
      confidence: 76,
    },
  },
];

function calculateStats(decisions: Decision[]): AppStats {
  if (decisions.length === 0) {
    return {
      totalDecisions: 0,
      averageConfidence: 0,
      emotionalDecisions: 0,
      logicalDecisions: 0,
      thisWeekCount: 0,
      highConfidenceCount: 0,
    };
  }

  const totalConfidence = decisions.reduce(
    (sum, decision) => sum + decision.result.confidence,
    0,
  );

  const emotionalDecisionCount = decisions.filter(
    (decision) => decision.result.emotionalScore > decision.result.logicalScore,
  ).length;
  const emotionalDecisions = Math.round(
    (emotionalDecisionCount / decisions.length) * 100,
  );
  const logicalDecisions = 100 - emotionalDecisions;

  const weekAgo = Date.now() - 1000 * 60 * 60 * 24 * 7;
  const thisWeekCount = decisions.filter(
    (decision) => new Date(decision.createdAt).getTime() >= weekAgo,
  ).length;

  const highConfidenceCount = decisions.filter(
    (decision) => decision.result.confidence >= 75,
  ).length;

  return {
    totalDecisions: decisions.length,
    averageConfidence: Math.round(totalConfidence / decisions.length),
    emotionalDecisions,
    logicalDecisions,
    thisWeekCount,
    highConfidenceCount,
  };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    async function hydrate() {
      try {
        const [storedDecisions, storedSettings] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.decisions),
          AsyncStorage.getItem(STORAGE_KEYS.settings),
        ]);

        if (storedDecisions) {
          setDecisions(JSON.parse(storedDecisions) as Decision[]);
        } else {
          setDecisions(initialSampleDecisions());
        }

        if (storedSettings) {
          setSettings({
            ...defaultSettings,
            ...(JSON.parse(storedSettings) as Partial<AppSettings>),
          });
        }
      } catch (error) {
        console.error("Failed to hydrate app context", error);
        setDecisions(initialSampleDecisions());
      } finally {
        setIsHydrated(true);
      }
    }

    void hydrate();
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void AsyncStorage.setItem(
      STORAGE_KEYS.decisions,
      JSON.stringify(decisions),
    ).catch((error) => {
      console.error("Failed to save decisions", error);
    });
  }, [decisions, isHydrated]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void AsyncStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify(settings),
    ).catch((error) => {
      console.error("Failed to save settings", error);
    });
  }, [isHydrated, settings]);

  const addDecision = useCallback(
    (decision: Omit<Decision, "id" | "createdAt">) => {
      const createdDecision: Decision = {
        ...decision,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };

      setDecisions((current) => [
        createdDecision,
        ...current,
      ]);

      return createdDecision;
    },
    [],
  );

  const addSampleDecision = useCallback(() => {
    const timestamp = new Date();
    const useLogic = Math.random() > 0.5;
    const confidence = 68 + Math.floor(Math.random() * 24);

    addDecision({
      title: `Decision ${timestamp.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })}`,
      options: [
        {
          id: generateId(),
          name: "Option A",
          weight: 3,
          pros: [],
          cons: [],
        },
        {
          id: generateId(),
          name: "Option B",
          weight: 4,
          pros: [],
          cons: [],
        },
      ],
      result: {
        winningOption: useLogic ? "Option B" : "Option A",
        winningPercentage: confidence,
        losingPercentage: 100 - confidence,
        emotionalScore: useLogic ? 42 : 61,
        logicalScore: useLogic ? 58 : 39,
        confidence,
      },
    });
  }, [addDecision]);

  const deleteDecision = useCallback((id: string) => {
    setDecisions((current) => current.filter((decision) => decision.id !== id));
  }, []);

  const updateDecision = useCallback((id: string, updates: Partial<Decision>) => {
    setDecisions((current) =>
      current.map((decision) =>
        decision.id === id ? { ...decision, ...updates } : decision,
      ),
    );
  }, []);

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((current) => ({
      ...current,
      ...updates,
    }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setSettings((current) => ({
      ...current,
      onboardingComplete: true,
    }));
  }, []);

  const resetAllData = useCallback(async () => {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.decisions,
      STORAGE_KEYS.settings,
    ]);

    setSettings(defaultSettings);
    setDecisions(initialSampleDecisions());
  }, []);

  const stats = useMemo(() => calculateStats(decisions), [decisions]);

  const value = useMemo<AppContextValue>(
    () => ({
      decisions,
      settings,
      stats,
      isHydrated,
      addDecision,
      addSampleDecision,
      deleteDecision,
      updateDecision,
      updateSettings,
      completeOnboarding,
      resetAllData,
    }),
    [
      addDecision,
      addSampleDecision,
      completeOnboarding,
      decisions,
      deleteDecision,
      isHydrated,
      resetAllData,
      settings,
      stats,
      updateDecision,
      updateSettings,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }

  return context;
}
