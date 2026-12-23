import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { DirectionDial } from '../../src/components/DirectionDial';
import { placeLabel } from '../../src/components/FriendRow';
import { Avatar } from '../../src/components/primitives/Avatar';
import { Badge } from '../../src/components/primitives/Badge';
import { Card } from '../../src/components/primitives/Card';
import { EmptyState } from '../../src/components/primitives/EmptyState';
import { Icon } from '../../src/components/primitives/Icon';
import { Screen } from '../../src/components/primitives/Screen';
import { Stack } from '../../src/components/primitives/Stack';
import { Text } from '../../src/components/primitives/Text';
import { StyledButton } from '../../src/components/StyledButton';
import { bearingDegrees, compassWord, distanceMeters, formatDistance, isNearby, timeAgo } from '../../src/lib/geo';
import { useGroups } from '../../src/state/GroupContext';
import { useT } from '../../src/state/SettingsContext';
import { colors, themed } from '../../src/theme';

function BackButton() {
  const t = useT();
  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/map'))}
      accessibilityRole="button"
      accessibilityLabel={t('backToMap')}
      style={styles.back}
      testID="back-button"
    >
      <Icon name="chevron-back" size={22} color={colors.text} />
    </Pressable>
  );
}

export default function FriendScreen() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { members, myPosition: me, places } = useGroups();
  const member = members.find((m) => m.id === id);

  if (member === undefined || member.location === null || me === null) {
    return (
      <Screen>
        <BackButton />
        <EmptyState
          title={t('friendNotFound')}
          description={
            me === null
              ? t('noOwnLocation')
              : t('friendNotSharing')
          }
        />
      </Screen>
    );
  }

  const loc = member.location;
  const meters = distanceMeters(me, loc);
  const bearing = bearingDegrees(me, loc);
  const nearby = isNearby(meters, me.accuracy, loc.accuracy);
  const label = placeLabel(loc, places);

  return (
    <Screen padding="md">
      <Stack gap="lg" flex={1}>
        <View style={styles.top}>
          <BackButton />
          <View style={{ flex: 1 }}>
            <Text size="lg" weight="bold" display>{t('findFriend', { name: member.name })}</Text>
            <Text size="sm" color={colors.textMuted}>{t('lastSeen', { time: timeAgo(loc.updatedAt) })}</Text>
          </View>
          <Avatar name={member.name} color={member.color} />
        </View>

        <DirectionDial bearing={nearby ? null : bearing} color={member.color} />

        <Stack gap="sm" align="center">
          <Text size="xxl" weight="bold" display testID="distance">{nearby ? t('nearby') : formatDistance(meters)}</Text>
          <Text weight="medium" align="center">{nearby ? t('nearbyText') : t('heading', { direction: compassWord(bearing) })}</Text>
          {label !== null && <Text color={colors.textMuted} align="center">{label}</Text>}
          {loc.accuracy !== null && (
            <View style={{ alignSelf: 'center' }}>
              <Badge label={t('gpsAccuracy', { meters: Math.round(loc.accuracy) })} />
            </View>
          )}
        </Stack>

        {loc.note !== '' && (
          <Card>
            <Stack padding="md" gap="sm">
              <Text size="sm" color={colors.textMuted}>{t('messageFrom', { name: member.name })}</Text>
              <Text weight="medium">“{loc.note}”</Text>
            </Stack>
          </Card>
        )}

        <View style={{ flex: 1 }} />
        <StyledButton
          label={t('flashMyScreen')}
          icon="flash"
          onPress={() => router.push({ pathname: '/flash', params: { name: member.name, color: member.color } })}
          testID="flash-button"
        />
      </Stack>
    </Screen>
  );
}

const styles = themed(() => StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
