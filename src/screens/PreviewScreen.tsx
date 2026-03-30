import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";
import colors from "../utils/colors";
import { useApp } from "../context/AppContext";
import type { RootStackParamList } from "../types/navigation";

type Props = StackScreenProps<RootStackParamList, "Preview">;

const PreviewScreen = ({ navigation }: Props) => {
  const ring = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const dot1 = useRef(new Animated.Value(0.5)).current;
  const dot2 = useRef(new Animated.Value(0.5)).current;
  const dot3 = useRef(new Animated.Value(0.5)).current;
  const { isHydrated, settings } = useApp();

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const timer = setTimeout(() => {
      navigation.replace(settings.onboardingComplete ? "Home" : "Welcome");
    }, 6000);

    return () => clearTimeout(timer);
  }, [isHydrated, navigation, settings.onboardingComplete]);

  useEffect(() => {
    Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.08,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]),
    ).start();

    const animateDot = (value: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(value, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0.5,
            duration: 350,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    };

    animateDot(dot1, 0);
    animateDot(dot2, 200);
    animateDot(dot3, 400);
  }, [dot1, dot2, dot3, pulse, ring]);

  const spin = ring.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  return (
    <View style={styles.container}>
      <View style={styles.orbBlue} />
      <View style={styles.orbGreen} />

      <View style={styles.content}>
        <Animated.View style={[styles.logoWrap, { transform: [{ scale: pulse }] }]}>
          <Animated.View style={[styles.outerRing, { transform: [{ rotate: spin }] }]} />
          <View style={styles.logoCore}>
            <View style={[styles.arc, styles.arcBlueTop]} />
            <View style={[styles.arc, styles.arcGreenRight]} />
            <View style={[styles.arc, styles.arcRedBottom]} />
            <View style={[styles.arc, styles.arcBlueLeft]} />
            <View style={styles.centerDot} />
          </View>
        </Animated.View>

        <View style={styles.titleBlock}>
          <Text style={styles.title}>Clarity</Text>
          <Text style={styles.subtitle}>Making decisions clear</Text>
        </View>

        <View style={styles.dots}>
          {[dot1, dot2, dot3].map((value, index) => (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                { opacity: value, transform: [{ scale: value }] },
              ]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.heroBackground,
  },
  orbBlue: {
    position: "absolute",
    top: "22%",
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primaryOrb,
  },
  orbGreen: {
    position: "absolute",
    bottom: -90,
    left: -80,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: colors.successOrb,
  },
  content: {
    alignItems: "center",
    gap: 30,
  },
  logoWrap: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  outerRing: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 48,
    borderWidth: 2,
    borderColor: colors.primaryBorderSoft,
  },
  logoCore: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  arc: {
    position: "absolute",
    width: 36,
    height: 8,
    borderRadius: 999,
  },
  arcBlueTop: {
    top: 14,
    backgroundColor: colors.primary,
    transform: [{ rotate: "28deg" }],
  },
  arcGreenRight: {
    right: 10,
    width: 22,
    backgroundColor: colors.success,
    transform: [{ rotate: "85deg" }],
  },
  arcRedBottom: {
    bottom: 16,
    width: 42,
    backgroundColor: colors.danger,
    transform: [{ rotate: "-18deg" }],
  },
  arcBlueLeft: {
    left: 10,
    width: 30,
    backgroundColor: colors.primary,
    transform: [{ rotate: "-55deg" }],
  },
  centerDot: {
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  titleBlock: {
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.textInverse,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
  dots: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
});

export default PreviewScreen;
