import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import colors from "../utils/colors";

interface WeightSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function WeightSlider({
  value,
  onChange,
  disabled,
}: WeightSliderProps) {
  const getColor = (weight: number) => {
    if (weight <= 2) return colors.weightLow;
    if (weight <= 3) return colors.primary;
    return colors.success;
  };

  return (
    <View style={styles.container}>
      <View style={styles.steps}>
        {[1, 2, 3, 4, 5].map((step) => {
          const active = step <= value;

          return (
            <Pressable
              key={step}
              disabled={disabled}
              onPress={() => onChange(step)}
              style={[
                styles.stepButton,
                active && { borderColor: getColor(value) },
                disabled && styles.disabled,
              ]}
            >
              <View
                style={[
                  styles.dot,
                  active
                    ? { backgroundColor: getColor(value) }
                    : styles.dotInactive,
                ]}
              />
              <Text style={styles.stepText}>{step}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.indicators}>
        {[1, 2, 3, 4, 5].map((step) => (
          <View
            key={step}
            style={[
              styles.indicator,
              step <= value
                ? { backgroundColor: getColor(value) }
                : styles.indicatorInactive,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  steps: {
    flexDirection: "row",
    gap: 8,
  },
  stepButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.surfaceSoft,
    backgroundColor: colors.surface,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginBottom: 6,
  },
  dotInactive: {
    backgroundColor: colors.surfaceSoft,
  },
  stepText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textDark,
  },
  indicators: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  indicatorInactive: {
    backgroundColor: colors.surfaceSoft,
  },
  disabled: {
    opacity: 0.55,
  },
});
