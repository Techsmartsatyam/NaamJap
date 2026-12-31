import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useJapThemeStore } from '../../features/jap/japThemeStore';
import { DEFAULT_MANTRAS, type MantraOption } from '../../utils/constants';

interface MantraModalProps {
  visible: boolean;
  activeMantraId: string;
  customMantras: MantraOption[];
  onSelect: (id: string) => void;
  onAdd: (label: string, devanagari: string) => Promise<{ ok: boolean; error?: string }>;
  onUpdate: (
    id: string,
    label: string,
    devanagari: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onDelete: (id: string) => Promise<void>;
  onClose: () => void;
}

export function MantraModal({
  visible,
  activeMantraId,
  customMantras,
  onSelect,
  onAdd,
  onUpdate,
  onDelete,
  onClose,
}: MantraModalProps) {
  const palette = useJapThemeStore((s) => s.japPalette);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [formError, setFormError] = useState('');

  const openAddForm = () => {
    setEditingId(null);
    setNameInput('');
    setTextInput('');
    setFormError('');
    setFormOpen(true);
  };

  const openEditForm = (m: MantraOption) => {
    setEditingId(m.id);
    setNameInput(m.label);
    setTextInput(m.devanagari);
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async () => {
    setFormError('');
    const result = editingId
      ? await onUpdate(editingId, nameInput, textInput)
      : await onAdd(nameInput, textInput);
    if (!result.ok) {
      setFormError(result.error || 'Could not save mantra.');
      return;
    }
    setFormOpen(false);
    setEditingId(null);
    setNameInput('');
    setTextInput('');
  };

  const handleDeletePress = (m: MantraOption) => {
    Alert.alert('Delete Mantra?', `Remove "${m.label}" from your custom mantras?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void onDelete(m.id) },
    ]);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.background, borderColor: palette.border },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: palette.border }]}>
            <View style={styles.flex}>
              <Text style={[styles.title, { color: palette.primary }]}>Mantra Select</Text>
              <Text style={[styles.subtitle, { color: palette.subtleText }]}>
                Choose or manage your personal Naam Jap mantras
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close">
              <Ionicons name="close" size={22} color={palette.text} />
            </Pressable>
          </View>

          {formOpen ? (
            <View style={styles.formBody}>
              <Text style={[styles.formTitle, { color: palette.primary }]}>
                {editingId ? 'Edit Custom Mantra' : 'Add Custom Mantra'}
              </Text>
              {formError ? (
                <Text style={[styles.errorText, { color: palette.primary }]}>{formError}</Text>
              ) : null}
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Mantra Name (e.g., Shri Radha)"
                placeholderTextColor={palette.subtleText}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                    color: palette.text,
                  },
                ]}
              />
              <TextInput
                value={textInput}
                onChangeText={setTextInput}
                placeholder="Mantra Text in Hindi / Sanskrit (e.g., श्री राधा)"
                placeholderTextColor={palette.subtleText}
                style={[
                  styles.input,
                  {
                    backgroundColor: palette.card,
                    borderColor: palette.border,
                    color: palette.text,
                  },
                ]}
              />
              <View style={styles.formActions}>
                <Pressable
                  onPress={() => setFormOpen(false)}
                  style={[styles.cancelBtn, { borderColor: palette.border }]}
                >
                  <Text style={{ color: palette.text, fontWeight: '600' }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleSave()}
                  style={[styles.saveBtn, { backgroundColor: palette.primary }]}
                >
                  <Text style={{ color: palette.heroText, fontWeight: '700' }}>Save</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.list}>
              <Text style={[styles.sectionLabel, { color: palette.subtleText }]}>
                DEVOTIONAL MANTRAS
              </Text>
              {DEFAULT_MANTRAS.map((m) => {
                const active = m.id === activeMantraId;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      onSelect(m.id);
                      onClose();
                    }}
                    style={[
                      styles.row,
                      {
                        backgroundColor: palette.card,
                        borderColor: active ? palette.primary : palette.border,
                        borderWidth: active ? 2 : 1,
                      },
                    ]}
                  >
                    <View style={styles.flex}>
                      <Text style={[styles.rowTitle, { color: palette.text }]}>{m.label}</Text>
                      <Text style={[styles.rowSub, { color: palette.primary }]}>
                        {m.devanagari}
                      </Text>
                    </View>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={20} color={palette.primary} />
                    ) : null}
                  </Pressable>
                );
              })}

              <View style={styles.customHeader}>
                <Text style={[styles.sectionLabel, { color: palette.subtleText }]}>
                  CUSTOM MANTRAS ({customMantras.length})
                </Text>
                <Pressable
                  onPress={openAddForm}
                  style={[styles.addChip, { backgroundColor: palette.primary }]}
                >
                  <Ionicons name="add" size={16} color={palette.heroText} />
                  <Text style={{ color: palette.heroText, fontSize: 12, fontWeight: '700' }}>
                    Add Mantra
                  </Text>
                </Pressable>
              </View>

              {customMantras.length === 0 ? (
                <Text style={[styles.emptyText, { color: palette.subtleText }]}>
                  No custom mantras added yet. Tap &ldquo;Add Mantra&rdquo; to create one in Hindi
                  or Sanskrit.
                </Text>
              ) : (
                customMantras.map((m) => {
                  const active = m.id === activeMantraId;
                  return (
                    <View
                      key={m.id}
                      style={[
                        styles.row,
                        {
                          backgroundColor: palette.card,
                          borderColor: active ? palette.primary : palette.border,
                          borderWidth: active ? 2 : 1,
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => {
                          onSelect(m.id);
                          onClose();
                        }}
                        style={styles.flex}
                      >
                        <Text style={[styles.rowTitle, { color: palette.text }]}>{m.label}</Text>
                        <Text style={[styles.rowSub, { color: palette.primary }]}>
                          {m.devanagari}
                        </Text>
                      </Pressable>
                      <View style={styles.rowActions}>
                        {active ? (
                          <Ionicons name="checkmark-circle" size={18} color={palette.primary} />
                        ) : null}
                        <Pressable onPress={() => openEditForm(m)} style={styles.iconBtn}>
                          <Ionicons name="create-outline" size={18} color={palette.secondary} />
                        </Pressable>
                        <Pressable onPress={() => handleDeletePress(m)} style={styles.iconBtn}>
                          <Ionicons name="trash-outline" size={18} color={palette.primary} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.52)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '84%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1.5,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  flex: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700' },
  subtitle: { fontSize: 12, marginTop: 2 },
  closeBtn: { padding: 6 },
  list: { padding: 16, gap: 10 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginTop: 4 },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    gap: 10,
  },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowSub: { fontSize: 13, marginTop: 2 },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconBtn: { padding: 6 },
  emptyText: { fontSize: 12.5, fontStyle: 'italic', paddingVertical: 8 },
  formBody: { padding: 18, gap: 12 },
  formTitle: { fontSize: 16, fontWeight: '700' },
  errorText: { fontSize: 12.5, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  formActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
});
