import React, { useRef } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import colors from "../utils/colors";

interface FloatingActionButtonProps {
  onClick: () => void;
  icon: React.ReactNode;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

export function FloatingActionButton({
  onClick,
  icon,
  label,
  style,
}: FloatingActionButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  return (
    <Animated.View style={[styles.shadow, style, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onClick}
        onPressIn={() => {
          Animated.spring(scale, {
            toValue: 0.96,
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
        style={styles.button}
      >
        {icon}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: "absolute",
    right: 24,
    bottom: 24,
    borderRadius: 999,
    shadowColor: colors.black,
    shadowOpacity: 0.22,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  button: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.success,
  },
});
