import { StyleSheet, View } from 'react-native';
import { useHeading } from '../hooks/useHeading';
import { t } from '../i18n';
import { colors, themed } from '../theme';
import { HeadingArrow } from './HeadingArrow';
import { Icon } from './primitives/Icon';
import { Text } from './primitives/Text';

interface DirectionDialProps {
  bearing: number | null;
  color: string;
  size?: number;
}

export function DirectionDial({ bearing, color, size = 280 }: DirectionDialProps) {
  const heading = useHeading() ?? 0;
  const arrow = bearing === null ? null : (bearing - heading + 360) % 360;
  const layer = { width: size, height: size };
  return (
    <View
      style={[styles.wrap, layer]}
      accessibilityRole="image"
      accessibilityLabel={arrow === null ? t('nearby') : t('arrowA11y', { degrees: Math.round(arrow) })}
      testID="direction-dial"
    >
      {[1, 0.7, 0.4].map((f) => (
        <View key={f} style={[styles.ring, f === 1 && styles.outer, { width: size * f, height: size * f, borderRadius: (size * f) / 2 }]} />
      ))}
      <View style={[styles.layer, layer, { transform: [{ rotate: `${-heading}deg` }] }]}>
        {[0, 90, 180, 270].map((deg) => (
          <View key={deg} style={[styles.layer, layer, { transform: [{ rotate: `${deg}deg` }] }]}>
            <View style={styles.tick} />
          </View>
        ))}
        <View style={[styles.north, { left: size / 2 - 12, transform: [{ rotate: `${heading}deg` }] }]}>
          <Text size="sm" weight="bold" color={colors.textMuted}>N</Text>
        </View>
      </View>
      {arrow === null ? (
        <View style={[styles.layer, layer]} testID="direction-nearby">
          <Icon name="people" size={size * 0.35} color={color} />
        </View>
      ) : (
        <View style={[styles.layer, layer, { transform: [{ rotate: `${arrow}deg` }] }]} testID="direction-arrow">
          <HeadingArrow size={size * 0.5} color={color} />
        </View>
      )}
    </View>
  );
}

const styles = themed(() => StyleSheet.create({
  wrap: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center' },
  layer: { position: 'absolute', left: 0, top: 0, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 1, borderColor: colors.border },
  outer: { backgroundColor: colors.surface, borderColor: colors.borderStrong },
  tick: { position: 'absolute', top: 8, width: 2, height: 12, borderRadius: 1, backgroundColor: colors.borderStrong },
  north: { position: 'absolute', top: 24, width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
}));
