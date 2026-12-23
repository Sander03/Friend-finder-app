import { router } from 'expo-router';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FriendRow } from '../../src/components/FriendRow';
import { goBack, IconButton } from '../../src/components/IconButton';
import { LiveMap } from '../../src/components/LiveMap';
import { MeRow } from '../../src/components/MeRow';
import { Badge } from '../../src/components/primitives/Badge';
import { EmptyState } from '../../src/components/primitives/EmptyState';
import { Icon } from '../../src/components/primitives/Icon';
import { Screen } from '../../src/components/primitives/Screen';
import { Spinner } from '../../src/components/primitives/Spinner';
import { Text } from '../../src/components/primitives/Text';
import { Radar } from '../../src/components/Radar';
import { StyledButton } from '../../src/components/StyledButton';
import { useKeyboardOpen } from '../../src/hooks/useKeyboardOpen';
import { useLocationSharing } from '../../src/hooks/useLocationSharing';
import { openLocationSettings, openPhoneSettings } from '../../src/lib/location';
import { shareLocation as uploadLocation } from '../../src/services/groupService';
import { useGroups } from '../../src/state/GroupContext';
import { useSettings, useT } from '../../src/state/SettingsContext';
import { useAuthStore } from '../../src/state/useAuthStore';
import { colors, radius, themed } from '../../src/theme';
import type { Member } from '../../src/types/Group';

export default function MapScreen() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const { group, members, places, myMemberId, myPosition, status, error, refreshMembers, load } = useGroups();
  const { mapView, shareLocation, update } = useSettings();
  const problem = useLocationSharing(shareLocation);
  const typing = useKeyboardOpen();

  if (status === 'loading' || status === 'idle') {
    return (
      <Screen scrollable={false}>
        <View style={styles.center}><Spinner size="large" /></View>
      </Screen>
    );
  }

  if (status === 'error') {
    return (
      <Screen>
        <IconButton icon="home-outline" label={t('toHome')} onPress={() => goBack('/')} testID="home-button" />
        <EmptyState
          title={t('groupLoadError')}
          description={error ?? undefined}
          action={<StyledButton label={t('retry')} icon="refresh" onPress={() => user !== null && void load(user.id)} testID="retry" />}
        />
      </Screen>
    );
  }

  if (group === null) {
    return (
      <Screen>
        <EmptyState
          title={t('noGroup')}
          description={t('noGroupMapText')}
          action={<StyledButton label={t('makeOrJoin')} onPress={() => router.replace('/new')} />}
        />
      </Screen>
    );
  }

  const friends = members.filter((m) => m.id !== myMemberId);
  const live = friends.filter((m) => m.location !== null).length;
  const openFriend = (member: Member) => router.push({ pathname: '/friend', params: { id: member.id } });
  const toggleSharing = () => update({ shareLocation: !shareLocation });
  const me = members.find((m) => m.id === myMemberId);
  const canEditNote = shareLocation && myPosition !== null && myMemberId !== null;

  const saveNote = async (note: string) => {
    if (myMemberId === null || myPosition === null) return;
    await uploadLocation({ id: myMemberId, groupId: group.id }, myPosition, note);
    await refreshMembers();
  };

  const demoNotice =
    myPosition?.isDemo !== true
      ? null
      : !shareLocation
        ? t('demoPaused')
        : problem === 'denied'
          ? t('demoDenied')
          : problem === 'off'
            ? t('demoOff')
            : t('demoFar');

  return (
    <Screen padding="none" scrollable={false}>
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <IconButton icon="home-outline" label={t('toHome')} onPress={() => goBack('/')} testID="home-button" />
          <View style={{ flex: 1 }}>
            {group.eventName !== '' && <Text size="sm" color={colors.textMuted}>{group.eventName}</Text>}
            <Text size="xl" weight="bold" display>{group.name}</Text>
          </View>
          <Pressable
            onPress={toggleSharing}
            accessibilityRole="switch"
            accessibilityState={{ checked: shareLocation }}
            accessibilityLabel={shareLocation ? t('pauseSharing') : t('resumeSharing')}
            testID="share-toggle"
          >
            <Badge label={shareLocation ? t('live') : t('paused')} variant={shareLocation ? 'success' : 'warning'} />
          </Pressable>
          <IconButton icon="people-outline" label={t('groupAndInvite')} onPress={() => router.push('/group')} testID="group-button" />
        </View>

        {demoNotice !== null && !typing && (
          <View style={styles.notice}>
            <Icon name="information-circle-outline" size={18} color={colors.warning} />
            <View style={{ flex: 1 }}>
              <Text size="sm" color={colors.warning}>{demoNotice}</Text>
            </View>
          </View>
        )}

        {myPosition !== null && !typing && (
          <View style={styles.switch} accessibilityRole="tablist">
            {(['radar', 'map'] as const).map((view) => (
              <Pressable
                key={view}
                onPress={() => update({ mapView: view })}
                accessibilityRole="tab"
                accessibilityState={{ selected: mapView === view }}
                style={[styles.switchItem, mapView === view && styles.switchActive]}
                testID={`view-${view}`}
              >
                <Icon name={view === 'radar' ? 'radio-outline' : 'map-outline'} size={16} color={mapView === view ? colors.onAccent : colors.textMuted} />
                <Text size="sm" weight="medium" color={mapView === view ? colors.onAccent : colors.textMuted}>
                  {view === 'radar' ? t('radar') : t('map')}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={[styles.radar, typing && styles.hidden]}>
          {myPosition !== null ? (
            mapView === 'map' ? (
              <LiveMap me={myPosition} members={friends} places={places} onSelectMember={openFriend} />
            ) : (
              <Radar me={myPosition} members={friends} places={places} onSelectMember={openFriend} />
            )
          ) : !shareLocation ? (
            <EmptyState
              title={t('pausedTitle')}
              description={t('pausedText')}
              action={<StyledButton label={t('shareLocation')} icon="navigate" onPress={toggleSharing} testID="resume-sharing" />}
            />
          ) : problem !== null ? (
            <EmptyState
              title={problem === 'off' ? t('gpsOffTitle') : t('deniedTitle')}
              description={problem === 'off' ? t('gpsOffText') : t('deniedText')}
              action={
                Platform.OS !== 'web' ? (
                  <StyledButton
                    label={t('openPhoneSettings')}
                    icon="settings-outline"
                    variant="secondary"
                    onPress={problem === 'off' ? openLocationSettings : openPhoneSettings}
                  />
                ) : undefined
              }
            />
          ) : (
            <View style={styles.finding}>
              <Spinner size="large" />
              <Text color={colors.textMuted}>{t('findingYou')}</Text>
            </View>
          )}
        </View>

        <View style={[styles.sheet, typing && styles.sheetTyping]}>
          <View style={styles.sheetHeader}>
            <Text size="lg" weight="bold" display>{t('friends')}</Text>
            <Text size="sm" color={colors.textMuted}>{t('liveOf', { live, total: friends.length })}</Text>
          </View>
          {myMemberId !== null && (
            <MeRow
              name={me?.name ?? user?.name ?? ''}
              color={me?.color ?? colors.accent}
              note={me?.location?.note ?? ''}
              canEdit={canEditNote}
              onSave={saveNote}
            />
          )}
          <ScrollView style={styles.list}>
            {friends.map((member) => (
              <FriendRow
                key={member.id}
                member={member}
                me={myPosition}
                places={places}
                onPress={() => openFriend(member)}
              />
            ))}
          </ScrollView>
        </View>
      </View>
    </Screen>
  );
}

const styles = themed(() => StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    margin: 16,
    marginBottom: 8,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 12,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  notice: { flexDirection: 'row', gap: 8, marginHorizontal: 20, marginBottom: 4, alignItems: 'flex-start' },
  switch: {
    flexDirection: 'row',
    alignSelf: 'center',
    marginTop: 4,
    padding: 4,
    gap: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  switchItem: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 14, borderRadius: radius.pill },
  switchActive: { backgroundColor: colors.accent },
  radar: { flex: 1, minHeight: 280, padding: 8, alignItems: 'center', justifyContent: 'center' },
  hidden: { display: 'none' },
  finding: { alignItems: 'center', gap: 12 },
  sheet: {
    maxHeight: '40%',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    gap: 8,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  sheetTyping: { maxHeight: '100%', flexShrink: 1, marginTop: 'auto' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 4 },
  list: { flexGrow: 0, borderRadius: radius.sm },
}));
