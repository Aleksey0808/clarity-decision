import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Image
} from "react-native";
import type { StackScreenProps } from "@react-navigation/stack";

import { EmotionToggle } from "../components/EmotionToggle";
import { SectionCard } from "../components/SectionCard";
import { WeightSlider } from "../components/WeightSlider";
import { useApp } from "../context/AppContext";
import type {
  DecisionMode,
  DecisionResult,
  Option,
  ProCon,
} from "../types/app";
import type { RootStackParamList } from "../types/navigation";
import colors from "../utils/colors";
import { generateId } from "../utils/helpers";

type Props = StackScreenProps<RootStackParamList, "Create">;

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 5;

function createOption(): Option {
  return {
    id: generateId(),
    name: "",
    weight: 3,
    pros: [],
    cons: [],
  };
}

function createProCon(kind: "pros" | "cons"): ProCon {
  return {
    id: `${kind}-${generateId()}`,
    text: "",
    weight: 3,
    type: "logic",
  };
}

function calculateDecisionResult(options: Option[]): DecisionResult {
  const scoredOptions = options.map((option) => {
    const prosScore = option.pros.reduce((sum, item) => sum + item.weight, 0);
    const consScore = option.cons.reduce((sum, item) => sum + item.weight, 0);
    const baseScore = option.weight * 12 + prosScore * 8 - consScore * 6;

    const emotionalScore = option.pros.reduce(
      (sum, item) => sum + (item.type === "emotion" ? item.weight : 0),
      0,
    ) + option.cons.reduce(
      (sum, item) => sum + (item.type === "emotion" ? item.weight : 0),
      0,
    );

    const logicalScore = option.pros.reduce(
      (sum, item) => sum + (item.type === "logic" ? item.weight : 0),
      0,
    ) + option.cons.reduce(
      (sum, item) => sum + (item.type === "logic" ? item.weight : 0),
      0,
    );

    return {
      option,
      baseScore,
      emotionalScore,
      logicalScore,
    };
  });

  const sorted = [...scoredOptions].sort((left, right) => right.baseScore - left.baseScore);
  const winner = sorted[0];
  const runnerUp = sorted[1] ?? winner;

  const winnerRaw = Math.max(winner.baseScore, 1);
  const loserRaw = Math.max(runnerUp.baseScore, 1);
  const total = winnerRaw + loserRaw;
  const winningPercentage = Math.round((winnerRaw / total) * 100);
  const losingPercentage = 100 - winningPercentage;

  const scoreGap = Math.max(0, winner.baseScore - runnerUp.baseScore);
  const confidence = Math.max(52, Math.min(96, 55 + scoreGap * 2));

  const totalEmotion = scoredOptions.reduce((sum, item) => sum + item.emotionalScore, 0);
  const totalLogic = scoredOptions.reduce((sum, item) => sum + item.logicalScore, 0);
  const modeTotal = totalEmotion + totalLogic;

  return {
    winningOption: winner.option.name,
    winningPercentage,
    losingPercentage,
    emotionalScore: modeTotal === 0 ? 50 : Math.round((totalEmotion / modeTotal) * 100),
    logicalScore: modeTotal === 0 ? 50 : Math.round((totalLogic / modeTotal) * 100),
    confidence,
  };
}

export default function CreateScreen({ navigation }: Props) {
  const { addDecision } = useApp();
  const [title, setTitle] = useState("");
  const [options, setOptions] = useState<Option[]>([createOption(), createOption()]);

  const namedOptions = useMemo(
    () => options.filter((option) => option.name.trim().length > 0),
    [options],
  );

  const addOption = () => {
    if (options.length >= MAX_OPTIONS) {
      return;
    }

    setOptions((current) => [...current, createOption()]);
  };

  const removeOption = (optionId: string) => {
    if (options.length <= MIN_OPTIONS) {
      return;
    }

    setOptions((current) => current.filter((option) => option.id !== optionId));
  };

  const updateOption = (optionId: string, updates: Partial<Option>) => {
    setOptions((current) =>
      current.map((option) =>
        option.id === optionId ? { ...option, ...updates } : option,
      ),
    );
  };

  const addItem = (optionId: string, kind: "pros" | "cons") => {
    setOptions((current) =>
      current.map((option) =>
        option.id === optionId
          ? { ...option, [kind]: [...option[kind], createProCon(kind)] }
          : option,
      ),
    );
  };

  const updateItem = (
    optionId: string,
    kind: "pros" | "cons",
    itemId: string,
    updates: Partial<ProCon>,
  ) => {
    setOptions((current) =>
      current.map((option) =>
        option.id === optionId
          ? {
            ...option,
            [kind]: option[kind].map((item) =>
              item.id === itemId ? { ...item, ...updates } : item,
            ),
          }
          : option,
      ),
    );
  };

  const removeItem = (optionId: string, kind: "pros" | "cons", itemId: string) => {
    setOptions((current) =>
      current.map((option) =>
        option.id === optionId
          ? {
            ...option,
            [kind]: option[kind].filter((item) => item.id !== itemId),
          }
          : option,
      ),
    );
  };

  const showValidationError = (message: string) => {
    Alert.alert("Create Decision", message);
  };

  const handleSave = () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      showValidationError("Enter a title for your decision.");
      return;
    }

    if (namedOptions.length < MIN_OPTIONS) {
      showValidationError("Add at least two named options.");
      return;
    }

    const preparedOptions = namedOptions.map((option) => ({
      ...option,
      pros: option.pros.filter((item) => item.text.trim().length > 0),
      cons: option.cons.filter((item) => item.text.trim().length > 0),
    }));

    const hasArguments = preparedOptions.some(
      (option) => option.pros.length > 0 || option.cons.length > 0,
    );

    if (!hasArguments) {
      showValidationError("Add at least one pro or con before saving.");
      return;
    }

    const result = calculateDecisionResult(preparedOptions);

    const createdDecision = addDecision({
      title: trimmedTitle,
      options: preparedOptions,
      result,
    });

    navigation.replace("Result", { decisionId: createdDecision.id });
  };

  const renderItemCard = (
    optionId: string,
    kind: "pros" | "cons",
    item: ProCon,
    index: number,
  ) => {
    const isPros = kind === "pros";

    return (
      <View
        key={item.id}
        style={[
          styles.itemCard,
          isPros ? styles.proCard : styles.conCard,
        ]}
      >
        <View style={styles.itemHeader}>
          <Text style={styles.itemLabel}>
            {isPros ? `Pro ${index + 1}` : `Con ${index + 1}`}
          </Text>
          <Pressable
            onPress={() => removeItem(optionId, kind, item.id)}
            style={styles.removeChip}
          >
            <Text style={styles.removeChipText}>Remove</Text>
          </Pressable>
        </View>

        <TextInput
          value={item.text}
          onChangeText={(text) => updateItem(optionId, kind, item.id, { text })}
          placeholder={isPros ? "What's good about this?" : "What could go wrong?"}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
        />

        <View style={styles.controlBlock}>
          <Text style={styles.controlLabel}>Weight</Text>
          <WeightSlider
            value={item.weight}
            onChange={(weight) => updateItem(optionId, kind, item.id, { weight })}
          />
        </View>

        <View style={styles.controlBlock}>
          <Text style={styles.controlLabel}>Type</Text>
          <EmotionToggle
            value={item.type as DecisionMode}
            onChange={(type) => updateItem(optionId, kind, item.id, { type })}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Image source={require('../../assets/icons/back.png')} />
        </Pressable>

        <Text style={styles.heroTitle}>Create Decision</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <SectionCard
          title="What are you deciding?"
          description="Use a short question so the result stays easy to scan later."
        >
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="E.g., Should I change jobs?"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, styles.titleInput]}
          />
        </SectionCard>

        <SectionCard
          title="Options"
          description={`Add ${MIN_OPTIONS}-${MAX_OPTIONS} options (${options.length}/${MAX_OPTIONS})`}
        >
          <View style={styles.optionList}>
            {options.map((option, index) => (
              <View key={option.id} style={styles.optionRow}>
                <TextInput
                  value={option.name}
                  onChangeText={(name) => updateOption(option.id, { name })}
                  placeholder={`Option ${index + 1}`}
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, styles.optionInput]}
                />
                {options.length > MIN_OPTIONS ? (
                  <Pressable
                    onPress={() => removeOption(option.id)}
                    style={styles.optionRemoveButton}
                  >
                    <Text style={styles.optionRemoveText}>Delete</Text>
                  </Pressable>
                ) : null}
              </View>
            ))}

            {options.length < MAX_OPTIONS ? (
              <Pressable onPress={addOption} style={styles.addOptionButton}>
                <Image source={require('../../assets/icons/create.png')} />
                <Text style={styles.addOptionText}>Add Option</Text>
              </Pressable>
            ) : null}
          </View>
        </SectionCard>

        {namedOptions.map((option, index) => (
          <SectionCard
            key={option.id}
            title={option.name}
            description={`Option ${index + 1}`}
          >
            <View style={styles.optionSection}>
              <View style={styles.importanceCard}>
                <Text style={styles.importanceTitle}>Option Importance</Text>
                <Text style={styles.importanceText}>
                  Set how important this option is compared with the others.
                </Text>
                <WeightSlider
                  value={option.weight}
                  onChange={(weight) => updateOption(option.id, { weight })}
                />
              </View>

              <View style={styles.groupSection}>
                <View style={styles.groupHeader}>
                  <Text style={[styles.groupTitle, styles.proTitle]}>Pros</Text>
                  <Pressable
                    onPress={() => addItem(option.id, "pros")}
                    style={[styles.groupAddButton, styles.proAddButton]}
                  >
                    <Text style={[styles.groupAddText, styles.proAddText]}>Add Pro</Text>
                  </Pressable>
                </View>

                {option.pros.length > 0 ? (
                  option.pros.map((item, itemIndex) =>
                    renderItemCard(option.id, "pros", item, itemIndex),
                  )
                ) : (
                  <Text style={styles.groupEmptyText}>
                    Add benefits, advantages, or positive outcomes.
                  </Text>
                )}
              </View>

              <View style={styles.groupSection}>
                <View style={styles.groupHeader}>
                  <Text style={[styles.groupTitle, styles.conTitle]}>Cons</Text>
                  <Pressable
                    onPress={() => addItem(option.id, "cons")}
                    style={[styles.groupAddButton, styles.conAddButton]}
                  >
                    <Text style={[styles.groupAddText, styles.conAddText]}>Add Con</Text>
                  </Pressable>
                </View>

                {option.cons.length > 0 ? (
                  option.cons.map((item, itemIndex) =>
                    renderItemCard(option.id, "cons", item, itemIndex),
                  )
                ) : (
                  <Text style={styles.groupEmptyText}>
                    Add risks, tradeoffs, or things that make this option weaker.
                  </Text>
                )}
              </View>
            </View>
          </SectionCard>
        ))}

        <Pressable onPress={handleSave} style={styles.primaryAction}>
          <Image source={require('../../assets/icons/analyze.png')} />
          <Text style={styles.primaryActionText}>Analyze and Save</Text>
        </Pressable>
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
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    flexDirection: 'row',
    alignItems: 'center'
  },
  backButton: {
    paddingHorizontal: 14,
    // paddingVertical: 10,

  },
  heroTitle: {
    fontSize: 30,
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
  input: {
    borderWidth: 1,
    borderColor: colors.surfaceSoft,
    borderRadius: 16,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.textPrimary,
  },
  titleInput: {
    minHeight: 56,
  },
  optionList: {
    gap: 12,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  optionInput: {
    flex: 1,
  },
  optionRemoveButton: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: "#FDECEC",
  },
  optionRemoveText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.danger,
  },
  addOptionButton: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.primaryBorderSoft,
    borderRadius: 16,
    paddingVertical: 14,
    backgroundColor: colors.primaryOrbSoft,
    alignItems: "center",
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10
  },
  addOptionText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  optionSection: {
    gap: 18,
  },
  importanceCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primaryBorderSoft,
    backgroundColor: colors.primaryOrbSoft,
    padding: 16,
    gap: 12,
  },
  importanceTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  importanceText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  groupSection: {
    gap: 12,
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  groupTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  proTitle: {
    color: colors.success,
  },
  conTitle: {
    color: colors.danger,
  },
  groupAddButton: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  proAddButton: {
    backgroundColor: colors.successOrbSoft,
  },
  conAddButton: {
    backgroundColor: "#FDECEC",
  },
  groupAddText: {
    fontSize: 12,
    fontWeight: "700",
  },
  proAddText: {
    color: colors.greenDark,
  },
  conAddText: {
    color: colors.danger,
  },
  groupEmptyText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  itemCard: {
    borderRadius: 20,
    padding: 14,
    gap: 12,
  },
  proCard: {
    backgroundColor: "#F2FCF7",
    borderWidth: 1,
    borderColor: colors.successOrb,
  },
  conCard: {
    backgroundColor: "#FFF5F5",
    borderWidth: 1,
    borderColor: "#F9CACA",
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  removeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  removeChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  controlBlock: {
    gap: 8,
  },
  controlLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  primaryAction: {
    marginTop: 4,
    borderRadius: 18,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    alignItems: "center",
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10
  },
  primaryActionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textInverse,
  },
});
