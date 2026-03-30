import React, { useMemo, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import colors from "../utils/colors";

interface DecisionCardProps {
  title: string;
  date: string;
  winningOption: string;
  confidence: number;
  emotionalScore: number;
  logicalScore: number;
  onClick?: () => void;
  onDelete?: () => void;
}

export function DecisionCard({
  title,
  date,
  winningOption,
  confidence,
  emotionalScore,
  logicalScore,
  onClick,
  onDelete,
}: DecisionCardProps) {
  const isEmotional = emotionalScore > logicalScore;
  const scale = useRef(new Animated.Value(1)).current;
  const clampedConfidence = useMemo(
    () => Math.max(0, Math.min(confidence, 100)),
    [confidence],
  );

  return (
    // <View style={styles.container}>

    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onClick}
        onPressIn={() => {
          Animated.spring(scale, {
            toValue: 0.985,
            useNativeDriver: true,
            speed: 30,
            bounciness: 4,
          }).start();
        }}
        onPressOut={() => {
          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 30,
            bounciness: 6,
          }).start();
        }}
        style={styles.card}
      >
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Image source={isEmotional ? require('../../assets/icons/heart.png') : require('../../assets/icons/brein.png')} />
        </View>
        {onDelete ? (
          <Pressable onPress={onDelete} style={styles.deleteButton}>
            <Image source={require('../../assets/icons/delete.png')} />
          </Pressable>
        ) : null}

        <View style={styles.content}>
          <View>
            <Text style={styles.metaLabel}>Winner</Text>
            <Text style={styles.winner}>{winningOption}</Text>
          </View>

          <View>
            <View style={styles.confidenceRow}>
              <Text style={styles.metaLabel}>Confidence</Text>
              <Text style={styles.confidenceValue}>{clampedConfidence}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${clampedConfidence}%` },
                ]}
              />
            </View>
          </View>

          <Text style={styles.date}>{date}</Text>
        </View>
      </Pressable>
    </Animated.View>
    // </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
  },
  deleteButton: {
    position: "absolute",
    right: 20,
    top: "50%",
    marginTop: -22,
    zIndex: 2,
    // paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    // backgroundColor: colors.destructive,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
    // paddingRight: 64,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  content: {
    gap: 12,
  },
  metaLabel: {
    marginBottom: 4,
    fontSize: 13,
    color: colors.textSecondary,
  },
  winner: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textPrimary,
  },
  confidenceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  confidenceValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: colors.surfaceSoft,
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
