import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { GoalStatus } from '../../features/analytics/analyticsSelectors';
import type { ThemePalette } from '../../theme/colors';

interface DailyGoalRingProps {
  goal: GoalStatus;
  palette: ThemePalette;
  onSaveGoal: (target: number | null) => void;
}

export const DailyGoalRing = React.memo(function DailyGoalRing({
  goal,
  palette,
  onSaveGoal,
}: DailyGoalRingProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const [inputVal, setInputVal] = useState(goal.hasGoal ? String(goal.target) : '');

  const size = 128;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = goal.hasGoal
    ? circumference * (1 - goal.percent / 100)
    : circumference;

  const openEditor = () => {
    setInputVal(goal.hasGoal ? String(goal.target) : '');
    setModalVisible(true);
  };

  const handleSave = () => {
    const parsed = parseInt(inputVal.trim(), 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      onSaveGoal(null);
    } else {
      onSaveGoal(parsed);
    }
    setModalVisible(false);
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="flag-outline" size={18} color={palette.accent} />
          <Text style={[styles.cardTitle, { color: palette.primary }]}>Daily Goal</Text>
        </View>
        <Pressable
          onPress={openEditor}
          style={[
            styles.editBtn,
            { borderColor: palette.accent, backgroundColor: `${palette.accent}18` },
          ]}
        >
          <Text style={[styles.editBtnText, { color: palette.primary }]}>
            {goal.hasGoal ? 'Edit Goal' : 'Set Goal'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={styles.ringWrap}>
          <Svg width={size} height={size}>
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={palette.border}
              strokeWidth={strokeWidth}
              fill="none"
            />
            {goal.hasGoal && goal.percent > 0 ? (
              <Circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                stroke={goal.completed ? palette.secondary : palette.accent}
                strokeWidth={strokeWidth}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            ) : null}
          </Svg>
          <View style={styles.ringCenter}>
            <Text style={[styles.ringPercent, { color: palette.primary }]}>
              {goal.hasGoal ? `${goal.percent}%` : '—'}
            </Text>
            <Text style={[styles.ringSub, { color: palette.subtleText }]}>
              {goal.hasGoal ? (goal.completed ? 'Complete' : 'of goal') : 'No target'}
            </Text>
          </View>
        </View>

        <View style={styles.metricsCol}>
          <View style={styles.metricLine}>
            <Text style={[styles.metricLabel, { color: palette.subtleText }]}>Today&apos;s Jap</Text>
            <Text style={[styles.metricVal, { color: palette.primary }]}>{goal.current}</Text>
          </View>
          <View style={styles.metricLine}>
            <Text style={[styles.metricLabel, { color: palette.subtleText }]}>Daily Target</Text>
            <Text style={[styles.metricVal, { color: palette.text }]}>
              {goal.hasGoal ? goal.target : 'Not set'}
            </Text>
          </View>
          <View style={styles.metricLine}>
            <Text style={[styles.metricLabel, { color: palette.subtleText }]}>Remaining</Text>
            <Text style={[styles.metricVal, { color: palette.secondary }]}>
              {goal.hasGoal ? goal.remaining : '—'}
            </Text>
          </View>
          {!goal.hasGoal ? (
            <Text style={[styles.hintText, { color: palette.subtleText }]}>
              Configure a daily Jap target to track completion.
            </Text>
          ) : null}
        </View>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.modalTitle, { color: palette.primary }]}>Set Daily Jap Target</Text>
            <Text style={[styles.modalHint, { color: palette.subtleText }]}>
              Enter the number of Naam Jap counts you want to complete each day (e.g., 108, 216, 1008). Leave blank to clear.
            </Text>
            <TextInput
              value={inputVal}
              onChangeText={(t) => setInputVal(t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="e.g. 108"
              placeholderTextColor={palette.subtleText}
              style={[
                styles.input,
                { color: palette.text, borderColor: palette.border, backgroundColor: palette.background },
              ]}
            />
            <View style={styles.presetRow}>
              {[108, 216, 540, 1008].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setInputVal(String(n))}
                  style={[styles.presetChip, { borderColor: palette.accent }]}
                >
                  <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '700' }}>{n}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={[styles.modalBtn, { borderColor: palette.border }]}
              >
                <Text style={{ color: palette.text, fontWeight: '600' }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={[styles.modalBtn, { backgroundColor: palette.primary, borderColor: palette.primary }]}
              >
                <Text style={{ color: palette.heroText, fontWeight: '700' }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  editBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  editBtnText: { fontSize: 12, fontWeight: '700' },
  body: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ringWrap: { width: 128, height: 128, alignItems: 'center', justifyContent: 'center' },
  ringCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  ringPercent: { fontSize: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  ringSub: { fontSize: 11, fontWeight: '600' },
  metricsCol: { flex: 1, gap: 8 },
  metricLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metricLabel: { fontSize: 13 },
  metricVal: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  hintText: { fontSize: 11, lineHeight: 15, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: { width: '100%', maxWidth: 360, borderRadius: 20, borderWidth: 1, padding: 18, gap: 12 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  modalHint: { fontSize: 12.5, lineHeight: 18 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 16, fontWeight: '600' },
  presetRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  presetChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  modalActions: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 4 },
  modalBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
});
