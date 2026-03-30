import React, { useMemo } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Share,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { BalanceScale } from "../components/BalanceScale";
import { ResultGauge } from "../components/ResultGauge";
import { useApp } from "../context/AppContext";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";

type Props = StackScreenProps<RootStackParamList, "Result">;

function getConfidenceLevel(confidence: number) {
  if (confidence >= 80) {
    return { text: "Very High", color: colors.success };
  }

  if (confidence >= 60) {
    return { text: "High", color: colors.primary };
  }

  if (confidence >= 40) {
    return { text: "Moderate", color: colors.warning };
  }

  return { text: "Low", color: colors.danger };
}

export default function ResultScreen({ navigation, route }: Props) {
  const { decisions } = useApp();
  const { decisionId } = route.params;

  const decision = useMemo(
    () => decisions.find((item) => item.id === decisionId) ?? null,
    [decisionId, decisions],
  );

  if (!decision || !decision.result) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Decision not found</Text>
        <Text style={styles.emptyText}>
          The requested result is no longer available.
        </Text>
        <Pressable
          onPress={() => navigation.replace("Home")}
          style={styles.emptyButton}
        >
          <Text style={styles.emptyButtonText}>Back Home</Text>
        </Pressable>
      </View>
    );
  }

  const { result } = decision;
  const confidenceLevel = getConfidenceLevel(result.confidence);
  const isEmotional = result.emotionalScore > result.logicalScore;
  const losingOption =
    decision.options.find((option) => option.name !== result.winningOption)?.name ??
    "Other";

  const handleShare = async () => {
    try {
      const result = await Share.share({
        message:
          'Share the app',
      });
    } catch (error: any) {
      Alert.alert(error.message);
    }
  };

  const handleEdit = () => {
    navigation.replace("Create");
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <View style={styles.heroLeft}>
            <Pressable onPress={() => navigation.replace("Home")} style={styles.heroButton}>
              <Image source={require('../../assets/icons/back.png')} />
            </Pressable>
            <Text style={styles.heroTitle}>Result</Text>
          </View>

          <View style={styles.heroActions}>
            <Pressable onPress={handleEdit} style={styles.heroButton}>
              <Image source={require('../../assets/icons/edit.png')} />
            </Pressable>
            <Pressable onPress={handleShare} style={styles.heroButton}>
              <Image source={require('../../assets/icons/share.png')} />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleBlock}>
          <Text style={styles.decisionTitle}>{decision.title}</Text>
          <Text style={styles.decisionSubtitle}>Analysis Complete</Text>
        </View>

        <View style={styles.surfaceCard}>
          <BalanceScale
            leftPercentage={result.winningPercentage}
            rightPercentage={result.losingPercentage}
            leftLabel={result.winningOption}
            rightLabel={losingOption}
          />
        </View>

        <View style={styles.winnerCard}>
          <Text style={styles.winnerLabel}>Recommended Choice</Text>
          <Text style={styles.winnerValue}>{result.winningOption}</Text>
          <Text style={styles.winnerConfidence}>
            {result.winningPercentage}% confidence
          </Text>
        </View>

        <View style={styles.gaugeGrid}>
          <View style={styles.gaugeCard}>
            <ResultGauge
              percentage={result.logicalScore}
              label="Logical"
              color={colors.primary}
              icon={(require('../../assets/icons/brein2.png'))}
            />
          </View>
          <View style={styles.gaugeCard}>
            <ResultGauge
              percentage={result.emotionalScore}
              label="Emotional"
              color={colors.danger}
              icon={(require('../../assets/icons/heart2.png'))}
            />
          </View>
        </View>

        <View style={styles.surfaceCard}>
          <View style={styles.sectionHeader}>
            <Image source={require('../../assets/icons/upGreen.png')} />
            <Text style={styles.sectionTitle}>Confidence Level</Text>
          </View>

          <View style={styles.confidenceRow}>
            <View>
              <Text style={[styles.confidenceValue, { color: confidenceLevel.color }]}>
                {confidenceLevel.text}
              </Text>
              <Text style={styles.confidenceMeta}>{result.confidence}% certain</Text>
            </View>

            <View style={styles.decisionType}>
              <Text style={styles.typeLabel}>Decision Type</Text>
              <View style={styles.sectionHeader}>
                <Image source={isEmotional ? require('../../assets/icons/heart.png') : require('../../assets/icons/brein.png')} />
                <Text style={[styles.typeValue, isEmotional ? styles.typeEmotion : styles.typeLogic]}>
                  {isEmotional ? "Emotional" : "Logical"}
                </Text>
              </View>

            </View>
          </View>
        </View>

        <View style={[styles.surfaceCard, styles.insightCard]}>
          <Text style={styles.sectionTitle}>Insight</Text>
          <Text style={styles.insightText}>
            {isEmotional
              ? "This decision leans more toward emotional factors. Make sure you are comfortable with how this choice feels."
              : "This decision is driven more by logical factors. The structure of your inputs strongly supports this choice."}
          </Text>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={() => navigation.replace("Home")}
            style={[styles.actionButton, styles.secondaryAction]}
          >
            <Image source={require('../../assets/icons/done.png')} />
            <Text style={styles.secondaryActionText}>Done</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.replace("Create")}
            style={[styles.actionButton, styles.primaryAction]}
          >
            <Text style={styles.primaryActionText}>New Decision</Text>
          </Pressable>
        </View>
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
  heroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  heroActions: {
    flexDirection: "row",
    gap: 8,
    marginLeft: 12,
  },
  heroButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textInverse,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
    gap: 16,
  },
  titleBlock: {
    alignItems: "center",
    paddingTop: 4,
  },
  decisionTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
  },
  decisionSubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
  },
  surfaceCard: {
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: 20,
  },
  winnerCard: {
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    backgroundColor: colors.primary,
  },
  winnerLabel: {
    fontSize: 13,
    color: colors.textInverseSoft,
  },
  winnerValue: {
    marginTop: 8,
    fontSize: 32,
    fontWeight: "700",
    color: colors.textInverse,
    textAlign: "center",
  },
  winnerConfidence: {
    marginTop: 6,
    fontSize: 17,
    color: colors.textInverse,
  },
  gaugeGrid: {
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center'
  },
  gaugeCard: {
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    borderRadius: 24,
    backgroundColor: colors.surface,
    // paddingVertical: 24,
    // paddingHorizontal: 20,
  },
  sectionHeader: {
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  confidenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 12,
  },
  confidenceValue: {
    fontSize: 28,
    fontWeight: "700",
  },
  confidenceMeta: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textSecondary,
  },
  decisionType: {
    alignItems: "flex-end",
  },
  typeLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 8
  },
  typeValue: {
    // marginTop: 6,
    fontSize: 15,
    fontWeight: "700",
  },
  typeEmotion: {
    color: colors.danger,
  },
  typeLogic: {
    color: colors.primary,
  },
  insightCard: {
    backgroundColor: "#F4F8FF",
  },
  insightText: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 24,
    color: colors.textDark,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    paddingTop: 4,
  },
  actionButton: {
    flex: 1,
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryAction: {
    borderWidth: 1,
    borderColor: colors.surfaceSoftAlt,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  primaryAction: {
    backgroundColor: colors.primary,
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textInverse,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: colors.background,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textSecondary,
  },
  emptyButton: {
    marginTop: 20,
    borderRadius: 16,
    backgroundColor: colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  emptyButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textInverse,
  },
});
