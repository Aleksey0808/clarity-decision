import React, { useMemo, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { useApp } from "../context/AppContext";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";

type Props = StackScreenProps<RootStackParamList, "Welcome">;

export default function WelcomeScreen({ navigation }: Props) {
  const { completeOnboarding } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const rise = useRef(new Animated.Value(0)).current;

  const slides = useMemo(
    () => [
      {
        icon: require('../../assets/welcome/img1.png'),
        title: "Structure Your Decisions",
        description: "Break complex choices into clear factors.",
        color: colors.primary,
      },
      {
        icon: require('../../assets/welcome/img2.png'),
        title: "Balance Logic and Emotion",
        description: "Weight both reason and instinct before you choose.",
        color: colors.success,
      },
      {
        icon: require('../../assets/welcome/img3.png'),
        title: "See the Outcome Clearly",
        description: "Review the strongest option with a simple summary.",
        color: colors.danger,
      },
    ],
    [],
  );

  const animateIn = () => {
    fade.setValue(0);
    rise.setValue(16);
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.timing(rise, {
        toValue: 0,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleStart = () => {
    completeOnboarding();
    navigation.replace("Home");
  };

  const handleNext = () => {
    if (currentSlide === slides.length - 1) {
      handleStart();
      return;
    }

    setCurrentSlide((value) => value + 1);
    requestAnimationFrame(animateIn);
  };

  const slide = slides[currentSlide];

  return (
    <View style={styles.container}>
      <View style={styles.gradientA} />
      <View style={styles.gradientB} />

      <Pressable onPress={handleStart} style={styles.skipButton}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <View style={styles.content}>
        <Animated.View
          style={[
            styles.slide,
            { opacity: fade, transform: [{ translateY: rise }] },
          ]}
        >
          <View style={[styles.iconWrap, { backgroundColor: `${slide.color}24` }]}>
            <Image source={slide.icon} />
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.description}>{slide.description}</Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {slides.map((item, index) => (
            <View
              key={item.title}
              style={[
                styles.dot,
                index === currentSlide && styles.dotActive,
                index === currentSlide && { backgroundColor: slide.color },
              ]}
            />
          ))}
        </View>

        <Pressable onPress={handleNext} style={[styles.cta, { backgroundColor: slide.color }]}>
          <Text style={styles.ctaText}>
            {currentSlide === slides.length - 1 ? "Start Deciding" : "Next"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 32,
  },
  gradientA: {
    position: "absolute",
    top: -60,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: colors.primaryOrbSoft,
  },
  gradientB: {
    position: "absolute",
    bottom: -50,
    left: -30,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: colors.successOrbSoft,
  },
  skipButton: {
    alignSelf: "flex-end",
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  skipText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  slide: {
    alignItems: "center",
  },
  iconWrap: {
    width: 132,
    height: 132,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 14,
  },
  description: {
    fontSize: 17,
    lineHeight: 25,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  footer: {
    gap: 24,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceSoftAlt,
  },
  dotActive: {
    width: 28,
  },
  cta: {
    minHeight: 56,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.textInverse,
  },
});
