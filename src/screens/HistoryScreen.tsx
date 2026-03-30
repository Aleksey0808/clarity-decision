import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { DecisionCard } from "../components/DecisionCard";
import { useApp } from "../context/AppContext";
import type { Decision } from "../types/app";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";
import { formatDate } from "../utils/helpers";

type Props = StackScreenProps<RootStackParamList, "History">;
type SortOption = "recent" | "confident" | "emotional" | "logical";

const SORT_OPTIONS: Array<{ label: string; value: SortOption }> = [
  { label: "Recent", value: "recent" },
  { label: "Confidence", value: "confident" },
  { label: "Emotional", value: "emotional" },
  { label: "Logical", value: "logical" },
];

function sortDecisions(decisions: Decision[], sortBy: SortOption) {
  const sorted = [...decisions];

  switch (sortBy) {
    case "confident":
      sorted.sort((a, b) => b.result.confidence - a.result.confidence);
      break;
    case "emotional":
      sorted.sort((a, b) => b.result.emotionalScore - a.result.emotionalScore);
      break;
    case "logical":
      sorted.sort((a, b) => b.result.logicalScore - a.result.logicalScore);
      break;
    case "recent":
    default:
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
      break;
  }

  return sorted;
}

function getStats(decisions: Decision[]) {
  if (decisions.length === 0) {
    return {
      emotionalPercent: 0,
      logicalPercent: 0,
      highConfidenceCount: 0,
    };
  }

  const emotionalCount = decisions.filter(
    (decision) => decision.result.emotionalScore > decision.result.logicalScore,
  ).length;
  const logicalCount = decisions.length - emotionalCount;
  const highConfidenceCount = decisions.filter(
    (decision) => decision.result.confidence >= 75,
  ).length;

  return {
    emotionalPercent: Math.round((emotionalCount / decisions.length) * 100),
    logicalPercent: Math.round((logicalCount / decisions.length) * 100),
    highConfidenceCount,
  };
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Text style={styles.emptyIconText}>+</Text>
      </View>
      <Text style={styles.emptyTitle}>No decisions yet</Text>
      <Text style={styles.emptyText}>
        Your completed decisions will appear here once you create the first one.
      </Text>
      <Pressable onPress={onCreate} style={styles.primaryAction}>
        <Text style={styles.primaryActionText}>Create decision</Text>
      </Pressable>
    </View>
  );
}

export default function HistoryScreen({ navigation }: Props) {
  const { decisions, deleteDecision } = useApp();
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  const sortedDecisions = useMemo(
    () => sortDecisions(decisions, sortBy),
    [decisions, sortBy],
  );
  const stats = useMemo(() => getStats(decisions), [decisions]);

  const handleDelete = (id: string) => {
    Alert.alert("Delete decision?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteDecision(id),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../../assets/icons/back.png')} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.heroTitle}>History</Text>
          </View>
        </View>

        {decisions.length > 0 ? (
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Image source={require('../../assets/icons/up.png')} />
              <Text style={styles.statValue}>{decisions.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statCard}>
              <Image source={require('../../assets/icons/medal.png')} />
              <Text style={[styles.statValue, { color: colors.danger }]}>
                {stats.emotionalPercent}%
              </Text>
              <Text style={styles.statLabel}>Emotional</Text>
            </View>
            <View style={styles.statCard}>
              <Image source={require('../../assets/icons/lightning.png')} />
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {stats.logicalPercent}%
              </Text>
              <Text style={styles.statLabel}>Logical</Text>
            </View>

          </View>
        ) : null}
      </View>

      {decisions.length > 0 ? (
        <>
          <View style={styles.sectionHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image source={require('../../assets/icons/filter.png')} />
              <Text style={styles.sectionTitle}>Sort by</Text>
            </View>

            <View style={styles.chipRow}>
              {SORT_OPTIONS.map((option) => {
                const isActive = option.value === sortBy;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setSortBy(option.value)}
                    style={[styles.chip, isActive ? styles.chipActive : null]}
                  >
                    <Text style={[styles.chipText, isActive ? styles.chipTextActive : null]}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <FlatList
            data={sortedDecisions}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <DecisionCard
                title={item.title}
                date={formatDate(item.createdAt)}
                winningOption={item.result.winningOption}
                confidence={item.result.confidence}
                emotionalScore={item.result.emotionalScore}
                logicalScore={item.result.logicalScore}
                onClick={() => navigation.navigate("Result", { decisionId: item.id })}
                onDelete={() => handleDelete(item.id)}
              />
            )}
            ListFooterComponent={
              <View style={styles.footerActions}>
                <Pressable
                  onPress={() => navigation.navigate("Stats")}
                  style={[styles.secondaryAction, styles.footerButton]}
                >
                  <Image source={require('../../assets/icons/stat.png')} />
                  <Text style={styles.secondaryActionText}>View statistics</Text>
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate("Create")}
                  style={[styles.primaryAction, styles.footerButton]}
                >
                  <Image style={{ height: 16, width: 16, tintColor: '#fff' }} source={require('../../assets/icons/plus.png')} />
                  <Text style={styles.primaryActionText}>New decision</Text>
                </Pressable>
              </View>
            }
          />
        </>
      ) : (
        <EmptyState onCreate={() => navigation.navigate("Create")} />
      )}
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
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 14,
    // paddingVertical: 10,
    marginRight: 12,
  },
  headerCopy: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.textInverse,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "30.5%",
    minWidth: 92,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.heroOverlay,
    alignItems: 'center',
    gap: 10
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textInverse,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textInverseSoft,
  },
  statMeta: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textInverse,
    marginBottom: 6,
  },
  statHint: {
    fontSize: 13,
    color: colors.textInverseSoft,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceSoft,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 14,
  },
  footerActions: {
    marginTop: 8,
    alignItems: "center",
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  footerButton: {
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: 'row',
    gap: 10,
    width: '49%'
  },
  primaryAction: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textInverse,
  },
  secondaryAction: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primaryBorderSoft,
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.primary,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.surfaceMuted,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyIconText: {
    fontSize: 32,
    fontWeight: "400",
    color: colors.textMuted,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  emptyText: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
