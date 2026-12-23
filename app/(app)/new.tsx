import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { goBack, IconButton } from '../../src/components/IconButton';
import { Card } from '../../src/components/primitives/Card';
import { InputField } from '../../src/components/primitives/InputField';
import { Screen } from '../../src/components/primitives/Screen';
import { Stack } from '../../src/components/primitives/Stack';
import { Text } from '../../src/components/primitives/Text';
import { SegmentedControl } from '../../src/components/SegmentedControl';
import { StyledButton } from '../../src/components/StyledButton';
import { errorText } from '../../src/lib/errors';
import { useAuthStore } from '../../src/state/useAuthStore';
import { useGroups } from '../../src/state/GroupContext';
import { useT } from '../../src/state/SettingsContext';
import { colors } from '../../src/theme';
import type { GroupDays } from '../../src/types/Group';

export default function NewGroupScreen() {
  const t = useT();
  const { mode } = useLocalSearchParams<{ mode?: 'join' | 'create' }>();
  const user = useAuthStore((s) => s.user);
  const { join, create } = useGroups();

  const [code, setCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [days, setDays] = useState<GroupDays>(1);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const handleJoin = async () => {
    if (user === null) return;
    if (code.trim() === '') {
      setJoinError(t('codeRequired'));
      return;
    }
    setJoinError('');
    setJoining(true);
    try {
      await join(code, user.id);
      router.replace('/map');
    } catch (e) {
      setJoinError(errorText(e, 'joinFailed'));
    } finally {
      setJoining(false);
    }
  };

  const handleCreate = async () => {
    if (user === null) return;
    if (name.trim() === '') {
      setCreateError(t('nameRequired'));
      return;
    }
    setCreateError('');
    setCreating(true);
    try {
      await create(name.trim(), place.trim(), days, user.id);
      router.replace('/group');
    } catch (e) {
      setCreateError(errorText(e, 'createFailed'));
    } finally {
      setCreating(false);
    }
  };

  const joinCard = (
    <Card>
      <Stack padding="md" gap="md">
        <Stack gap="sm">
          {mode === undefined && <Text size="lg" weight="bold" display>{t('joinWithCode')}</Text>}
          <Text size="sm" color={colors.textMuted}>{t('joinWithCodeText')}</Text>
        </Stack>
        <InputField
          label={t('groupCode')}
          value={code}
          onChangeText={(t) => setCode(t.toUpperCase())}
          placeholder={t('codePlaceholder')}
          autoCapitalize="characters"
          onSubmitEditing={handleJoin}
          error={joinError !== '' ? joinError : undefined}
          testID="code-input"
        />
        <StyledButton label={t('join')} icon="enter-outline" onPress={handleJoin} isLoading={joining} testID="join-button" />
      </Stack>
    </Card>
  );

  const createCard = (
    <Card>
      <Stack padding="md" gap="md">
        <Stack gap="sm">
          {mode === undefined && <Text size="lg" weight="bold" display>{t('newGroup')}</Text>}
          <Text size="sm" color={colors.textMuted}>
            {t('newGroupText')}
          </Text>
        </Stack>
        <InputField label={t('groupName')} value={name} onChangeText={setName} placeholder={t('groupNamePlaceholder')} maxLength={40} testID="new-group-name" />
        <InputField
          label={t('where')}
          value={place}
          onChangeText={setPlace}
          placeholder={t('wherePlaceholder')}
          maxLength={40}
          onSubmitEditing={handleCreate}
          error={createError !== '' ? createError : undefined}
          testID="new-group-place"
        />
        <Stack gap="sm">
          <Text size="sm" weight="medium">{t('duration')}</Text>
          <SegmentedControl
            value={String(days)}
            onChange={(value) => setDays(Number(value) as GroupDays)}
            options={[
              { value: '1', label: t('oneDay') },
              { value: '3', label: t('threeDays') },
              { value: '7', label: t('oneWeek') },
            ]}
            testID="group-duration"
          />
          <Text size="sm" color={colors.textMuted}>{t('durationHint')}</Text>
        </Stack>
        <StyledButton label={t('createGroup')} icon="add" onPress={handleCreate} isLoading={creating} testID="create-group" />
      </Stack>
    </Card>
  );

  const title = mode === 'join' ? t('enterCode') : mode === 'create' ? t('newGroup') : t('addGroup');

  return (
    <Screen padding="md">
      <Stack gap="lg">
        <View style={styles.top}>
          <IconButton icon="chevron-back" label={t('back')} onPress={() => goBack('/')} testID="back-button" />
          <Text size="xl" weight="bold" display>{title}</Text>
        </View>
        {mode !== 'join' && createCard}
        {mode !== 'create' && joinCard}
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
