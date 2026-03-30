import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import colors from "../utils/colors";

interface ResultGaugeProps {
  percentage: number;
  label: string;
  color?: string;
  icon: undefined
}

export function ResultGauge({
  percentage,
  label,
  color = colors.primary,
  icon,
}: ResultGaugeProps) {
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const scale = useRef(new Animated.Value(0.7)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const fill = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const clamped = Math.max(0, Math.min(percentage, 100));
    const timer = setTimeout(() => {
      setDisplayPercentage(clamped);
      Animated.parallel([
        Animated.timing(fill, {
          toValue: clamped,
          duration: 900,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 14,
          bounciness: 6,
        }),
        Animated.timing(fade, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }, 250);

    return () => clearTimeout(timer);
  }, [fade, fill, percentage, scale]);

  const widthInterpolated = fill.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      <View style={styles.gaugeWrap}>
        <View style={styles.ringOuter}>
          <View style={styles.ringInner}>
            <Animated.View
              style={[
                styles.content,
                { opacity: fade, transform: [{ scale }] },
              ]}
            >
              <Image source={icon} />
              <Text style={[styles.percentage, { color }]}>
                {Math.round(displayPercentage)}%
              </Text>
              <Text style={styles.label}>{label}</Text>
            </Animated.View>
          </View>
        </View>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[styles.fill, { backgroundColor: color, width: widthInterpolated }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 16,
  },
  gaugeWrap: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  ringOuter: {
    width: 180,
    height: 180,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  ringInner: {
    width: 136,
    height: 136,
    borderRadius: 68,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  percentage: {
    fontSize: 40,
    fontWeight: "700",
  },
  label: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
  },
  track: {
    width: 180,
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: colors.surfaceSoft,
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
});
