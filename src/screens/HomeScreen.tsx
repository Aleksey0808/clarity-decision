import React from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { DecisionCard } from "../components/DecisionCard";
import { FloatingActionButton } from "../components/FloatingActionButton";
import { useApp } from "../context/AppContext";
import type { RootStackParamList } from "../types/navigation";
import { formatDate, getGreeting } from "../utils/helpers";
import colors from "../utils/colors";

type Props = StackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const {
    decisions,
    stats,
    deleteDecision,
  } = useApp();

  const handleDelete = (id: string) => {
    deleteDecision(id)

  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.headerRow}>
          <View style={styles.headerCopy}>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.subGreeting}>Ready to make a clear choice?</Text>
          </View>
          <View style={styles.headerActions}>
            {/* <Pressable
              onPress={() => navigation.navigate("History")}
              style={styles.ghostButton}
            >
              <Image source={require('../../assets/icons/history.png')} />
            </Pressable> */}
            <Pressable
              onPress={() => navigation.navigate("Settings")}
              style={styles.resetButton}
            >
              <Image source={require('../../assets/icons/setting.png')} />
            </Pressable>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Image source={require('../../assets/icons/up.png')} />
            <Text style={styles.statValue}>{stats.totalDecisions}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Image source={require('../../assets/icons/medal.png')} />
            <Text style={styles.statValue}>{stats.averageConfidence}%</Text>
            <Text style={styles.statLabel}>Avg Confidence</Text>
          </View>
          <View style={styles.statCard}>
            <Image source={require('../../assets/icons/lightning.png')} />
            <Text style={styles.statValue}>{stats.thisWeekCount}</Text>
            <Text style={styles.statLabel}>This Week</Text>
          </View>
          <View style={styles.wrapperStat}>
            <View style={styles.statCardWide}>
              <View style={[styles.statCardItem, { backgroundColor: '#FF6B6B40' }]}>
                <View style={styles.statCardWide}>
                  <Image source={require('../../assets/icons/heart.png')} />
                  <Text style={styles.statMeta}>
                    Emotion
                  </Text>
                </View>
                <Text style={[styles.statMeta, { fontSize: 24, fontWeight: 700 }]}>
                  {stats.emotionalDecisions}%
                </Text>
              </View>
              <View style={styles.statCardItem}>
                <View style={styles.statCardWide}>
                  <Image source={require('../../assets/icons/brein.png')} />
                  <Text style={styles.statMeta}>
                    Logic
                  </Text>
                </View>
                <Text style={[styles.statMeta, { fontSize: 24, fontWeight: 700 }]}>
                  {stats.logicalDecisions}%
                </Text>
              </View>

            </View>
            <View style={[styles.statCardItem, { width: '100%', flexDirection: 'row', alignItems: 'center' }]}>
              <Image source={require('../../assets/icons/upGreen.png')} />
              <View>
                <Text style={styles.statHighlight}>
                  {stats.highConfidenceCount} high-confidence decision
                </Text>
                <Text style={[styles.statHighlight, { fontSize: 12 }]}>
                  You're making clear choices!
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Recent Decisions</Text>
        <Pressable onPress={() => navigation.navigate('History')}>
          <Text style={styles.listSubtitle}>
            View All
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={decisions}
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
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.iconEmpty}>
              <Image source={require('../../assets/icons/plus.png')} />
            </View>
            <Text style={styles.emptyTitle}>No decisions yet</Text>
            <Text style={styles.emptySubText}>
              Create your first decision to get started
            </Text>
          </View>
        }
      />

      <FloatingActionButton
        onClick={() => navigation.navigate("Create")}
        label="Add decision"
        icon={<Text style={styles.fabIcon}>+</Text>}
      />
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
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerCopy: {
    flex: 1,
    paddingRight: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  greeting: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.textInverse,
  },
  subGreeting: {
    marginTop: 6,
    fontSize: 15,
    color: colors.textInverseMuted,
  },
  resetButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.heroOverlayStrong,
  },
  ghostButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.heroOverlay,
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
  statCardItem: {
    width: "49%",
    minWidth: 92,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.heroOverlay,
    alignItems: 'flex-start',
    gap: 10,
  },
  wrapperStat: {
    gap: 12,
    // flexDirection: 'row',
    alignItems: 'center',
  },
  statCardWide: {
    // width: "100%",
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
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
    fontSize: 14,
    color: colors.textInverse,
    // marginBottom: 6,
  },
  statHighlight: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.success,
  },
  listHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  listTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  listSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.beam,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    gap: 14,
  },
  emptyState: {
    paddingVertical: 64,
    alignItems: "center",
  },
  iconEmpty: {
    backgroundColor: colors.surfaceMuted,
    padding: 20,
    borderRadius: '100%'
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  emptySubText: {
    marginTop: 8,
    fontSize: 16,
    color: colors.emptyText,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  fabIcon: {
    fontSize: 32,
    lineHeight: 34,
    fontWeight: "400",
    color: colors.textInverse,
  },
});
