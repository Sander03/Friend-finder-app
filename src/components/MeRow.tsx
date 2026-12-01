import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useT } from '../state/SettingsContext';
import { colors, radius, themed } from '../theme';
import { Avatar } from './primitives/Avatar';
import { Icon } from './primitives/Icon';
import { InputField } from './primitives/InputField';
import { Text } from './primitives/Text';
import { StyledButton } from './StyledButton';

const MAX_NOTE_LENGTH = 120;

interface MeRowProps {
  name: string;
  color: string;
  note: string;
  canEdit: boolean;
  onSave: (note: string) => Promise<void>;
}

export function MeRow({ name, color, note, canEdit, onSave }: MeRowProps) {
  const t = useT();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const startEditing = () => {
    setDraft(note);
    setError('');
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave(draft.trim());
      setEditing(false);
    } catch {
      setError(t('noteSaveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <View style={styles.card} testID="me-row">
        <InputField
          label={t('whereAreYou')}
          value={draft}
          onChangeText={setDraft}
          placeholder={t('notePlaceholder')}
          autoCapitalize="sentences"
          maxLength={MAX_NOTE_LENGTH}
          onSubmitEditing={() => void handleSave()}
          error={error !== '' ? error : undefined}
          testID="note-input"
        />
        <View style={styles.actions}>
          <View style={{ flex: 1 }}>
            <StyledButton label={t('cancel')} variant="ghost" onPress={() => setEditing(false)} testID="note-cancel" />
          </View>
          <View style={{ flex: 1 }}>
            <StyledButton label={t('save')} icon="checkmark" onPress={() => void handleSave()} isLoading={saving} testID="note-save" />
          </View>
        </View>
      </View>
    );
  }

  const status = !canEdit ? t('noteNeedsSharing') : note !== '' ? `“${note}”` : t('addNote');

  return (
    <Pressable
      onPress={startEditing}
      disabled={!canEdit}
      accessibilityRole="button"
      accessibilityLabel={`${t('you')}, ${status}`}
      accessibilityHint={canEdit ? t('editNote') : undefined}
      testID="me-row"
      style={({ pressed }) => [styles.card, styles.row, pressed && styles.pressed]}
    >
      <Avatar name={name} color={color} />
      <View style={styles.text}>
        <Text weight="medium">{t('you')}</Text>
        <Text size="sm" color={note !== '' && canEdit ? colors.text : colors.textMuted} numberOfLines={2} testID="my-note">
          {status}
        </Text>
      </View>
      {canEdit && <Icon name="create-outline" size={20} color={colors.accentText} />}
    </Pressable>
  );
}

const styles = themed(() => StyleSheet.create({
  card: {
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.8 },
  text: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', gap: 8 },
}));
