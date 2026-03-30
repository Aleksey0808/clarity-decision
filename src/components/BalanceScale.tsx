import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import colors from "../utils/colors";

interface BalanceScaleProps {
  leftPercentage: number;
  rightPercentage: number;
  leftLabel: string;
  rightLabel: string;
}

export function BalanceScale({
  leftPercentage,
  rightPercentage,
  leftLabel,
  rightLabel,
}: BalanceScaleProps) {
  const tilt = useRef(new Animated.Value(0)).current;
  const leftLift = useRef(new Animated.Value(0)).current;
  const rightLift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const tiltAngle = Math.max(
      -12,
      Math.min(12, (leftPercentage - rightPercentage) / 5),
    );

    Animated.parallel([
      Animated.spring(tilt, {
        toValue: tiltAngle,
        useNativeDriver: true,
        speed: 10,
        bounciness: 5,
      }),
      Animated.timing(leftLift, {
        toValue: leftPercentage > rightPercentage ? 8 : -8,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rightLift, {
        toValue: rightPercentage > leftPercentage ? 8 : -8,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [leftLift, leftPercentage, rightLift, rightPercentage, tilt]);

  const rotation = tilt.interpolate({
    inputRange: [-12, 12],
    outputRange: ["-12deg", "12deg"],
  });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.scaleWrap, { transform: [{ rotate: rotation }] }]}>
        <View style={styles.beam} />

        <Animated.View
          style={[styles.leftPlateWrap, { transform: [{ translateY: leftLift }] }]}
        >
          <View style={[styles.plate, styles.leftPlate]}>
            <Text style={[styles.percentage, { color: colors.primary }]}>
              {leftPercentage}%
            </Text>
            <Text style={styles.label}>{leftLabel}</Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[styles.rightPlateWrap, { transform: [{ translateY: rightLift }] }]}
        >
          <View style={[styles.plate, styles.rightPlate]}>
            <Text style={[styles.percentage, { color: colors.success }]}>
              {rightPercentage}%
            </Text>
            <Text style={styles.label}>{rightLabel}</Text>
          </View>
        </Animated.View>
      </Animated.View>

      <View style={styles.pivotStem} />
      <View style={styles.pivotBase} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 260,
    alignItems: "center",
    justifyContent: "center",
  },
  scaleWrap: {
    width: 320,
    height: 120,
    justifyContent: "center",
  },
  beam: {
    height: 12,
    borderRadius: 999,
    backgroundColor: colors.beam,
    zIndex: 10
  },
  leftPlateWrap: {
    position: "absolute",
    left: 0,
    top: 8,
    zIndex: 20
  },
  rightPlateWrap: {
    position: "absolute",
    right: 0,
    top: 26,
    zIndex: 20
  },
  plate: {
    width: 98,
    minHeight: 84,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 14,
  },
  leftPlate: {
    borderColor: colors.primary,
  },
  rightPlate: {
    borderColor: colors.success,
  },
  percentage: {
    fontSize: 26,
    fontWeight: "700",
  },
  label: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
  },
  pivotStem: {
    width: 4,
    height: 58,
    backgroundColor: colors.pivot,
    marginTop: -55,
    zIndex: 1
  },
  pivotBase: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.pivot,
    marginTop: -6,
  },
});
