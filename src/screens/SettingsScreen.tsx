import React from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  View,
  Image,
  Linking
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { SectionCard } from "../components/SectionCard";
import { useApp } from "../context/AppContext";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";

type Props = StackScreenProps<RootStackParamList, "Settings">;

function SettingRow({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {description ? <Text style={styles.rowDescription}>{description}</Text> : null}
      </View>
      {action}
    </View>
  );
}

function NavigationRow({
  title,
  onPress,
  danger,
}: {
  title: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Text style={[styles.rowTitle, danger ? styles.dangerText : null]}>{title}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const { decisions, settings, updateSettings, resetAllData } = useApp();

  const handleExportData = async () => {
    await Share.share({
      message: JSON.stringify(decisions, null, 2),
      title: "Clarity Decisions Export",
    });
  };

  const handleClearData = () => {
    Alert.alert(
      "Clear all data?",
      "This will permanently delete all your decisions. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: () => {
            void resetAllData();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.headerRow}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../../assets/icons/back.png')} />
          </Pressable>
          <Text style={styles.heroTitle}>Settings</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

        <SectionCard title="Legal">
          <View style={styles.group}>
            <NavigationRow
              title="Privacy Policy"
              onPress={() => Linking.openURL('https://app-app.icu/claritydecisi')}
            />
          </View>
        </SectionCard>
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  backButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textInverse,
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
  group: {
    gap: 6,
  },
  row: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 6,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  rowDescription: {
    marginTop: 3,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chevron: {
    fontSize: 24,
    lineHeight: 24,
    color: colors.textMuted,
  },
  dangerText: {
    color: colors.danger,
  },
  version: {
    paddingTop: 6,
    textAlign: "center",
    fontSize: 13,
    color: colors.textMuted,
  },
});
