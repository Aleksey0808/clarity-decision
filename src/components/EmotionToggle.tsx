import React, { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import colors from "../utils/colors";

interface EmotionToggleProps {
  value: "logic" | "emotion";
  onChange: (value: "logic" | "emotion") => void;
  disabled?: boolean;
}

function ToggleButton({
  active,
  label,
  emoji,
  activeColor,
  disabled,
  onPress,
}: {
  active: boolean;
  label: string;
  emoji: string;
  activeColor: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.button,
          active && { backgroundColor: activeColor },
          disabled && styles.disabled,
        ]}
      >
        <Text style={[styles.emoji, active && styles.activeText]}>{emoji}</Text>
        <Text
          style={[
            styles.buttonText,
            active ? styles.activeText : styles.inactiveText,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function EmotionToggle({
  value,
  onChange,
  disabled,
}: EmotionToggleProps) {
  return (
    <View style={styles.container}>
      <ToggleButton
        active={value === "logic"}
        label="Logic"
        emoji="🧠"
        activeColor={colors.primary}
        disabled={disabled}
        onPress={() => onChange("logic")}
      />
      <ToggleButton
        active={value === "emotion"}
        label="Emotion"
        emoji="❤"
        activeColor={colors.danger}
        disabled={disabled}
        onPress={() => onChange("emotion")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  inactiveText: {
    color: colors.toggleInactiveText,
  },
  activeText: {
    color: colors.textInverse,
  },
  emoji: {
    fontSize: 14,
  },
  disabled: {
    opacity: 0.55,
  },
});
