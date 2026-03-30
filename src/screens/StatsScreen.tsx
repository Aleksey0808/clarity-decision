import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { useApp } from "../context/AppContext";
import type { Decision } from "../types/app";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";

type Props = StackScreenProps<RootStackParamList, "Stats">;

function getDetailedStats(decisions: Decision[]) {
  if (decisions.length === 0) {
    return {
      total: 0,
      avgConfidence: 0,
      emotionalPercent: 0,
      logicalPercent: 0,
      thisWeek: 0,
      thisMonth: 0,
      highConfidenceCount: 0,
      mediumConfidenceCount: 0,
      lowConfidenceCount: 0,
      avgOptionsPerDecision: "0.0",
      avgProsPerDecision: "0.0",
      avgConsPerDecision: "0.0",
      mostActiveDay: "N/A",
      decisionStreak: 0,
    };
  }

  const totalConfidence = decisions.reduce((sum, item) => sum + item.result.confidence, 0);
  const avgConfidence = Math.round(totalConfidence / decisions.length);

  const emotionalCount = decisions.filter(
    (item) => item.result.emotionalScore > item.result.logicalScore,
  ).length;
  const emotionalPercent = Math.round((emotionalCount / decisions.length) * 100);
  const logicalPercent = 100 - emotionalPercent;

  const weekAgo = Date.now() - 1000 * 60 * 60 * 24 * 7;
  const monthAgo = Date.now() - 1000 * 60 * 60 * 24 * 30;

  const thisWeek = decisions.filter(
    (item) => new Date(item.createdAt).getTime() >= weekAgo,
  ).length;
  const thisMonth = decisions.filter(
    (item) => new Date(item.createdAt).getTime() >= monthAgo,
  ).length;

  const highConfidenceCount = decisions.filter((item) => item.result.confidence >= 75).length;
  const mediumConfidenceCount = decisions.filter(
    (item) => item.result.confidence >= 50 && item.result.confidence < 75,
  ).length;
  const lowConfidenceCount = decisions.filter((item) => item.result.confidence < 50).length;

  const totalOptions = decisions.reduce((sum, item) => sum + item.options.length, 0);
  const totalPros = decisions.reduce(
    (sum, item) => sum + item.options.reduce((inner, option) => inner + option.pros.length, 0),
    0,
  );
  const totalCons = decisions.reduce(
    (sum, item) => sum + item.options.reduce((inner, option) => inner + option.cons.length, 0),
    0,
  );

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayCount: Record<string, number> = {};

  decisions.forEach((item) => {
    const dayName = dayNames[new Date(item.createdAt).getDay()];
    dayCount[dayName] = (dayCount[dayName] ?? 0) + 1;
  });

  const mostActiveDay =
    Object.entries(dayCount).sort((left, right) => right[1] - left[1])[0]?.[0] ?? "N/A";

  const normalizedDays = Array.from(
    new Set(
      decisions.map((item) => {
        const date = new Date(item.createdAt);
        date.setHours(0, 0, 0, 0);
        return date.getTime();
      }),
    ),
  ).sort((left, right) => right - left);

  let decisionStreak = 0;
  let expectedDay = new Date();
  expectedDay.setHours(0, 0, 0, 0);

  for (const timestamp of normalizedDays) {
    const diffDays = Math.floor((expectedDay.getTime() - timestamp) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      decisionStreak += 1;
      expectedDay = new Date(expectedDay.getTime() - 1000 * 60 * 60 * 24);
      continue;
    }

    if (decisionStreak === 0 && diffDays === 1) {
      decisionStreak += 1;
      expectedDay = new Date(expectedDay.getTime() - 2 * 1000 * 60 * 60 * 24);
      continue;
    }

    break;
  }

  return {
    total: decisions.length,
    avgConfidence,
    emotionalPercent,
    logicalPercent,
    thisWeek,
    thisMonth,
    highConfidenceCount,
    mediumConfidenceCount,
    lowConfidenceCount,
    avgOptionsPerDecision: (totalOptions / decisions.length).toFixed(1),
    avgProsPerDecision: (totalPros / decisions.length).toFixed(1),
    avgConsPerDecision: (totalCons / decisions.length).toFixed(1),
    mostActiveDay,
    decisionStreak,
  };
}

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color }]} />
    </View>
  );
}

function StatCard({
  label,
  value,
  accentColor,
}: {
  label: string;
  value: string | number;
  accentColor?: string;
}) {
  return (
    <View style={styles.smallStatCard}>
      <Text style={styles.smallStatLabel}>{label}</Text>
      <Text style={[styles.smallStatValue, accentColor ? { color: accentColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

export default function StatsScreen({ navigation }: Props) {
  const { decisions } = useApp();
  const stats = useMemo(() => getDetailedStats(decisions), [decisions]);

  const title =
    stats.total >= 10 ? "Decision Master!" : stats.total >= 5 ? "Great Progress!" : "Getting Started!";
  const message =
    stats.avgConfidence >= 70
      ? "You're making highly confident decisions. Keep up the excellent work!"
      : stats.avgConfidence >= 50
        ? "Your decision-making is solid. Keep analyzing to boost your confidence."
        : "Every decision helps you grow. Keep using Clarity to improve.";

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../../assets/icons/back.png')} />
          </Pressable>
          <View>
            <Text style={styles.heroTitle}>Statistics</Text>
            <Text style={styles.heroSubtitle}>Your decision insights</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.wrapperTitle}>
            <Image source={require('../../assets/statistics/img1.png')} />
            <Text style={styles.sectionTitle}>Overview</Text>
          </View>

          <View style={styles.grid}>
            <StatCard label="Total Decisions" value={stats.total} />
            <StatCard label="Avg. Confidence" value={`${stats.avgConfidence}%`} accentColor={colors.success} />
            <StatCard label="This Week" value={stats.thisWeek} accentColor={colors.primary} />
            <StatCard label="This Month" value={stats.thisMonth} accentColor={colors.danger} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.wrapperTitle}>
            <Image source={require('../../assets/statistics/img2.png')} />
            <Text style={styles.sectionTitle}>Decision Style</Text>
          </View>
          <View style={styles.metricBlock}>
            <View style={styles.metricRow}>
              <View style={styles.wrapperTitle}>
                <Image source={require('../../assets/statistics/img3.png')} />
                <Text style={styles.metricLabel}>Emotional</Text>
              </View>
              <Text style={[styles.metricValue, { color: colors.danger }]}>{stats.emotionalPercent}%</Text>
            </View>
            <ProgressBar value={stats.emotionalPercent} color={colors.danger} />
          </View>
          <View style={styles.metricBlock}>
            <View style={styles.metricRow}>
              <View style={styles.wrapperTitle}>
                <Image source={require('../../assets/statistics/img4.png')} />
                <Text style={styles.metricLabel}>Logical</Text>
              </View>
              <Text style={[styles.metricValue, { color: colors.primary }]}>{stats.logicalPercent}%</Text>
            </View>
            <ProgressBar value={stats.logicalPercent} color={colors.primary} />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.wrapperTitle}>
            <Image source={require('../../assets/statistics/img5.png')} />
            <Text style={styles.sectionTitle}>Confidence Levels</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>High (75%+)</Text>
            <Text style={[styles.listValue, { color: colors.success }]}>{stats.highConfidenceCount}</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Medium (50-74%)</Text>
            <Text style={[styles.listValue, { color: colors.primary }]}>{stats.mediumConfidenceCount}</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Low (&lt;50%)</Text>
            <Text style={[styles.listValue, { color: colors.danger }]}>{stats.lowConfidenceCount}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.wrapperTitle}>
            <Image source={require('../../assets/statistics/img6.png')} />
            <Text style={styles.sectionTitle}>Decision Complexity</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Avg. Options</Text>
            <Text style={[styles.listValue, { color: colors.primary }]}>{stats.avgOptionsPerDecision}</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Avg. Pros</Text>
            <Text style={[styles.listValue, { color: colors.success }]}>{stats.avgProsPerDecision}</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Avg. Cons</Text>
            <Text style={[styles.listValue, { color: colors.danger }]}>{stats.avgConsPerDecision}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.wrapperTitle}>
            <Image source={require('../../assets/statistics/img7.png')} />
            <Text style={styles.sectionTitle}>Activity Insights</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Most Active Day</Text>
            <Text style={styles.listValue}>{stats.mostActiveDay}</Text>
          </View>
          <View style={styles.listRow}>
            <Text style={styles.listLabel}>Decision Streak</Text>
            <View style={styles.wrapperTitle}>
              <Image source={require('../../assets/statistics/img8.png')} />
              <Text style={[styles.listValue, { color: colors.danger }]}>
                {stats.decisionStreak} day{stats.decisionStreak !== 1 ? "s" : ""}
              </Text>
            </View>
          </View>
        </View>

        {stats.total > 0 ? (
          <View style={styles.highlightCard}>
            <View style={styles.wrapperTitle}>
              <Image source={require('../../assets/statistics/img9.png')} />
              <Text style={styles.highlightTitle}>{title}</Text>
            </View>
            <Text style={styles.highlightText}>{message}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  hero: {
    backgroundColor: colors.heroBackground,
    paddingTop: 56,
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textInverse,
  },
  heroSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textInverseSoft,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
    gap: 16,
  },
  wrapperTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  card: {
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: 20,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  smallStatCard: {
    width: "48%",
    minWidth: 140,
    borderRadius: 18,
    padding: 14,
    backgroundColor: colors.surfaceMuted,
  },
  smallStatLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  smallStatValue: {
    marginTop: 8,
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  metricBlock: {
    gap: 8,
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  progressTrack: {
    width: "100%",
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceSoft,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  listRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  listValue: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  highlightCard: {
    borderRadius: 24,
    backgroundColor: colors.primary,
    padding: 22,
  },
  highlightTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textInverse,
  },
  highlightText: {
    marginTop: 10,
    fontSize: 14,
    lineHeight: 22,
    color: colors.textInverseSoft,
  },
});
