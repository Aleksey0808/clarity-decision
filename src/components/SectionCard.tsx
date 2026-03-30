import React, { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import colors from "../utils/colors";

interface SectionCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function SectionCard({
  title,
  description,
  children,
}: SectionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.surfaceMuted,
    borderRadius: 24,
    backgroundColor: colors.surface,
    padding: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  description: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textSecondary,
  },
});
