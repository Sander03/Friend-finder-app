import { memo, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useHeading } from '../hooks/useHeading';
import { distanceMeters, formatDistance, isNearby, isStale, offsetMeters, radarRange, rotateToHeading, type LatLng } from '../lib/geo';
import { t, type TranslationKey } from '../i18n';
import { useTheme } from '../state/SettingsContext';
import { colors, themed, type ColorScheme } from '../theme';
import type { Member, Place } from '../types/Group';
import { HeadingArrow } from './HeadingArrow';
import { Text } from './primitives/Text';

interface RadarProps {
  me: LatLng & { accuracy: number | null };
  members: Member[];
  places: Place[];
  onSelectMember: (member: Member) => void;
}

const MARKER = 40;
const LABEL_WIDTH = 136;
const BEZEL = 24;
const NEAREST_TO_ME = 46;
const NEARBY_TOGETHER = 66;
const NEARBY_SPOTS = [235, 125, 0];
const PLACES_WITHIN_M = 1000;
const BEAM_HALF_ANGLE = 24;
const BEAM_SPREAD = Math.tan((BEAM_HALF_ANGLE * Math.PI) / 180);
const RINGS = [1, 0.5, 0.25];
const WINDS: { key: TranslationKey; degrees: number }[] = [
  { key: 'north', degrees: 0 },
  { key: 'east', degrees: 90 },
  { key: 'south', degrees: 180 },
  { key: 'west', degrees: 270 },
];
const TICKS = Array.from({ length: 36 }, (_, i) => i * 10).filter((degrees) => degrees % 90 !== 0);

const onCircle = (degrees: number, distance: number) => ({
  x: Math.sin((degrees * Math.PI) / 180) * distance,
  y: -Math.cos((degrees * Math.PI) / 180) * distance,
});

const Ticks = memo(function Ticks({ size }: { size: number; scheme: ColorScheme }) {
  return TICKS.map((degrees) => {
    const { x, y } = onCircle(degrees, size / 2 - BEZEL / 2);
    const long = degrees % 30 === 0;
    const height = long ? 8 : 4;
    return (
      <View
        key={degrees}
        style={[styles.tick, long && styles.tickLong, { height, left: size / 2 + x - 1, top: size / 2 + y - height / 2, transform: [{ rotate: `${degrees}deg` }] }]}
      />
    );
  });
});

const Field = memo(function Field({ radius, beam, scheme }: { radius: number; beam: boolean; scheme: ColorScheme }) {
  const tones = [colors.surface, colors.surfaceRaised, colors.border];
  const fills = scheme === 'dark' ? tones : tones.reverse();
  return RINGS.map((fraction, i) => {
    const r = radius * Math.sqrt(fraction);
    return (
      <View
        key={fraction}
        style={[styles.field, { width: r * 2, height: r * 2, borderRadius: r, left: radius - r, top: radius - r, backgroundColor: fills[i] }]}
      >
        {beam && (
          <View style={[styles.beam, { left: r - r * BEAM_SPREAD, borderTopWidth: r, borderLeftWidth: r * BEAM_SPREAD, borderRightWidth: r * BEAM_SPREAD }]} />
        )}
      </View>
    );
  });
});

export function Radar({ me, members, places: allPlaces, onSelectMember }: RadarProps) {
  const [size, setSize] = useState(0);
  const heading = useHeading();
  const { scheme } = useTheme();
  const onLayout = (e: LayoutChangeEvent) => setSize(Math.min(e.nativeEvent.layout.width, e.nativeEvent.layout.height));

  const places = allPlaces.filter((p) => distanceMeters(me, p) <= PLACES_WITHIN_M);
  const located = members
    .filter((m) => m.location !== null)
    .map((member) => ({ member, location: member.location!, meters: distanceMeters(me, member.location!) }))
    .sort((a, b) => b.meters - a.meters);
  const nearby = located.filter((f) => isNearby(f.meters, me.accuracy, f.location.accuracy)).map((f) => f.member.id);
  const range = radarRange([...located.map((f) => f.meters), ...places.map((p) => distanceMeters(me, p))]);

  const half = size / 2;
  const radius = half - BEZEL;
  const toPixels = (meters: number) => radius * Math.sqrt(meters / range);
  const project = (point: LatLng, closest: number) => {
    const { right, ahead } = rotateToHeading(offsetMeters(me, point), heading ?? 0);
    const degrees = (Math.atan2(right, ahead) * 180) / Math.PI;
    const { x, y } = onCircle(degrees, Math.max(closest, toPixels(Math.hypot(right, ahead))));
    return { x: half + x, y: half + y, inBeam: heading !== null && Math.abs(degrees) <= BEAM_HALF_ANGLE };
  };

  return (
    <View style={styles.container} onLayout={onLayout} accessibilityLabel={t('mapA11y')} testID="radar">
      {size > 0 && (
        <View style={{ width: size, height: size }}>
          <View style={[styles.layer, { width: size, height: size, transform: [{ rotate: `${-(heading ?? 0)}deg` }] }]} pointerEvents="none">
            <Ticks size={size} scheme={scheme} />
          </View>
          {WINDS.map(({ key, degrees }) => {
            const { x, y } = onCircle(degrees - (heading ?? 0), half - BEZEL / 2);
            return (
              <View key={key} style={[styles.wind, { left: half + x - 10, top: half + y - 10 }]} pointerEvents="none">
                <Text size="sm" weight="bold" color={key === 'north' ? colors.accentText : colors.textMuted}>
                  {t(key).charAt(0).toUpperCase()}
                </Text>
              </View>
            );
          })}

          <View style={[styles.layer, { left: BEZEL, top: BEZEL, width: radius * 2, height: radius * 2 }]} pointerEvents="none">
            <Field radius={radius} beam={heading !== null} scheme={scheme} />
          </View>

          {RINGS.map((fraction) => {
            const { x, y } = onCircle(180, radius * Math.sqrt(fraction) - 12);
            return (
              <View key={fraction} style={[styles.ringLabel, { left: half + x - 35, top: half + y - 9 }]} pointerEvents="none">
                <Text size="sm" color={colors.textMuted}>{formatDistance(range * fraction).replace(/[.,]0 /, ' ')}</Text>
              </View>
            );
          })}

          {places.map((place) => {
            const { x, y } = project(place, 0);
            return (
              <View key={place.id} style={[styles.place, { left: x - LABEL_WIDTH / 2, top: y - 5 }]} pointerEvents="none">
                <View style={styles.placeDot} />
                <Text size="sm" weight="medium" color={colors.placeholder} align="center" numberOfLines={1}>{place.name}</Text>
              </View>
            );
          })}

          {heading !== null && (
            <View style={[styles.meArrow, { left: half - 14, top: half - 40 }]} pointerEvents="none" testID="heading-arrow">
              <HeadingArrow size={28} color={colors.accentText} />
            </View>
          )}
          <View style={[styles.me, { left: half - 11, top: half - 11 }]} accessibilityLabel={t('you')} pointerEvents="none" />

          {located.map(({ member, location, meters }) => {
            const spot = nearby.indexOf(member.id);
            const isClose = spot !== -1;
            const fixed = nearby.length === 1 ? onCircle(180, NEAREST_TO_ME) : onCircle(NEARBY_SPOTS[Math.max(0, spot) % NEARBY_SPOTS.length], NEARBY_TOGETHER);
            const { x, y, inBeam } = isClose ? { x: half + fixed.x, y: half + fixed.y, inBeam: false } : project(location, NEAREST_TO_ME);
            const stale = isStale(location.updatedAt);
            const accuracy = location.accuracy ?? 0;
            const halo = Math.max(MARKER + 10, Math.min(100, toPixels(meters + accuracy) - toPixels(Math.max(0, meters - accuracy))));
            return (
              <Pressable
                key={member.id}
                onPress={() => onSelectMember(member)}
                accessibilityRole="button"
                accessibilityLabel={`${t('findFriend', { name: member.name })}, ${isClose ? t('nearby') : formatDistance(meters)}`}
                style={({ pressed }) => [styles.friend, { left: x - LABEL_WIDTH / 2, top: y - MARKER / 2 }, pressed && styles.pressed]}
                testID={`radar-${member.name}`}
              >
                {!stale && (
                  <View
                    style={[
                      styles.halo,
                      { width: halo, height: halo, borderRadius: halo / 2, left: (LABEL_WIDTH - halo) / 2, top: (MARKER - halo) / 2, backgroundColor: `${member.color}2E` },
                    ]}
                  />
                )}
                <View
                  style={[
                    styles.marker,
                    stale ? { borderColor: member.color, borderStyle: 'dashed', backgroundColor: colors.surface } : { backgroundColor: member.color },
                    inBeam && !stale && styles.markerInBeam,
                  ]}
                >
                  <Text size="sm" weight="bold" color={stale ? colors.text : colors.onAccent}>
                    {member.name.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.nameTag}>
                  <View style={styles.name}>
                    <Text size="sm" weight="medium" numberOfLines={1}>{member.name}</Text>
                  </View>
                  <Text size="sm" color={colors.textMuted} numberOfLines={1}>{isClose ? t('nearby') : formatDistance(meters)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  container: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', left: 0, top: 0 },
  tick: { position: 'absolute', width: 2, borderRadius: 1, backgroundColor: colors.borderStrong },
  tickLong: { backgroundColor: colors.faint },
  wind: { position: 'absolute', width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  field: { position: 'absolute', overflow: 'hidden' },
  beam: {
    position: 'absolute',
    top: 0,
    width: 0,
    height: 0,
    borderTopColor: colors.meHalo,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  ringLabel: { position: 'absolute', width: 70, alignItems: 'center' },
  place: { position: 'absolute', width: LABEL_WIDTH, alignItems: 'center', gap: 3 },
  placeDot: { width: 10, height: 10, borderRadius: 2, backgroundColor: colors.placeholder, transform: [{ rotate: '45deg' }] },
  meArrow: { position: 'absolute', width: 28, height: 28 },
  me: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', borderWidth: 5, borderColor: colors.accentText },
  friend: { position: 'absolute', width: LABEL_WIDTH, alignItems: 'center' },
  pressed: { opacity: 0.7 },
  halo: { position: 'absolute' },
  marker: {
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    borderWidth: 3,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerInBeam: { borderColor: colors.text },
  nameTag: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 3,
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 999,
    backgroundColor: colors.background,
    maxWidth: LABEL_WIDTH,
  },
  name: { flexShrink: 1 },
}));
