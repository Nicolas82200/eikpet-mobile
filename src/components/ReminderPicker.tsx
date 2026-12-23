import React, { useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import type { RecurrenceUnit } from '../types/api';
import { colors, radius, spacing } from '../theme/colors';

export interface Recurrence {
  interval: number;
  unit: RecurrenceUnit;
}

/** Frequences courantes : couvrent la quasi-totalite des cas (anti-puces mensuel, vermifuge trimestriel, vaccin annuel). */
const PRESETS: { label: string; value: Recurrence }[] = [
  { label: 'Tous les mois', value: { interval: 1, unit: 'mois' } },
  { label: 'Tous les 3 mois', value: { interval: 3, unit: 'mois' } },
  { label: 'Tous les 6 mois', value: { interval: 6, unit: 'mois' } },
  { label: 'Tous les ans', value: { interval: 12, unit: 'mois' } },
];

const UNIT_LABELS: Record<RecurrenceUnit, string> = { jour: 'jours', mois: 'mois' };

function isPreset(value: Recurrence | null): boolean {
  return PRESETS.some((p) => p.value.interval === value?.interval && p.value.unit === value.unit);
}

export function formatRecurrence(interval: number | null, unit: RecurrenceUnit | null): string | null {
  if (!interval) return null;
  const resolvedUnit = unit ?? 'mois';
  if (resolvedUnit === 'mois' && interval === 1) return 'Tous les mois';
  if (resolvedUnit === 'mois' && interval === 12) return 'Tous les ans';
  if (resolvedUnit === 'jour' && interval === 1) return 'Tous les jours';
  return `Tous les ${interval} ${UNIT_LABELS[resolvedUnit]}`;
}

interface Props {
  value: Recurrence | null;
  onChange: (value: Recurrence | null) => void;
}

/**
 * Rappel automatique recurrent : oui/non, puis une frequence courante ou un intervalle
 * libre en jours/mois (ex: anti-puces tous les 28 jours selon le produit).
 */
export default function ReminderPicker({ value, onChange }: Props) {
  const [enabled, setEnabled] = useState(value !== null);
  const [custom, setCustom] = useState(value !== null && !isPreset(value));
  const [customInterval, setCustomInterval] = useState(custom ? String(value?.interval ?? '') : '');
  const [customUnit, setCustomUnit] = useState<RecurrenceUnit>(value?.unit ?? 'jour');

  const onToggle = (next: boolean) => {
    setEnabled(next);
    if (!next) {
      setCustom(false);
      onChange(null);
    }
  };

  const applyCustom = (rawInterval: string, unit: RecurrenceUnit) => {
    const interval = parseInt(rawInterval, 10);
    onChange(Number.isFinite(interval) && interval > 0 ? { interval, unit } : null);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Souhaites-tu un rappel recurrent ?</Text>
        <Switch value={enabled} onValueChange={onToggle} />
      </View>

      {enabled && (
        <>
          <View style={styles.chipRow}>
            {PRESETS.map((preset) => {
              const active =
                !custom && value?.interval === preset.value.interval && value.unit === preset.value.unit;
              return (
                <TouchableOpacity
                  key={preset.label}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setCustom(false);
                    onChange(preset.value);
                  }}
                >
                  <Text style={active ? styles.chipTextActive : styles.chipText}>{preset.label}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={[styles.chip, custom && styles.chipActive]}
              onPress={() => {
                setCustom(true);
                applyCustom(customInterval, customUnit);
              }}
            >
              <Text style={custom ? styles.chipTextActive : styles.chipText}>Personnalise</Text>
            </TouchableOpacity>
          </View>

          {custom && (
            <View style={styles.customRow}>
              <Text style={styles.customPrefix}>Tous les</Text>
              <TextInput
                style={styles.customInput}
                value={customInterval}
                onChangeText={(text) => {
                  const digits = text.replace(/[^0-9]/g, '');
                  setCustomInterval(digits);
                  applyCustom(digits, customUnit);
                }}
                keyboardType="number-pad"
                placeholder="30"
                placeholderTextColor={colors.textSecondary}
                maxLength={4}
              />
              {(['jour', 'mois'] as const).map((unit) => (
                <TouchableOpacity
                  key={unit}
                  style={[styles.unitChip, customUnit === unit && styles.chipActive]}
                  onPress={() => {
                    setCustomUnit(unit);
                    applyCustom(customInterval, unit);
                  }}
                >
                  <Text style={customUnit === unit ? styles.chipTextActive : styles.chipText}>
                    {UNIT_LABELS[unit]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: spacing.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  label: { color: colors.textSecondary, flexShrink: 1, paddingRight: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.textSecondary, fontSize: 13 },
  chipTextActive: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  customRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  customPrefix: { color: colors.textSecondary },
  customInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minWidth: 56,
    textAlign: 'center',
    color: colors.textPrimary,
  },
  unitChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
