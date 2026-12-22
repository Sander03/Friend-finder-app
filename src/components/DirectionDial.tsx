import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { useHeading } from '../hooks/useHeading';
import { t } from '../i18n';
import { colors } from '../theme';

interface DirectionDialProps {
  bearing: number;
  color: string;
  size?: number;
}

export function DirectionDial({ bearing, color, size = 280 }: DirectionDialProps) {
  const c = size / 2;
  const r = c - 4;
  const heading = useHeading() ?? 0;
  const arrow = (bearing - heading + 360) % 360;
  const northY = c - r + 33;
  return (
    <View style={styles.wrap} accessibilityRole="image" accessibilityLabel={t('arrowA11y', { degrees: Math.round(arrow) })}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle cx={c} cy={c} r={r} fill={colors.surface} stroke={colors.borderStrong} strokeWidth={1} />
        <Circle cx={c} cy={c} r={r * 0.7} fill="none" stroke={colors.border} strokeWidth={1} />
        <Circle cx={c} cy={c} r={r * 0.4} fill="none" stroke={colors.border} strokeWidth={1} />
        {[0, 90, 180, 270].map((deg) => (
          <Line
            key={deg}
            x1={c}
            y1={c - r + 8}
            x2={c}
            y2={c - r + 20}
            stroke={colors.borderStrong}
            strokeWidth={2}
            strokeLinecap="round"
            transform={`rotate(${deg - heading} ${c} ${c})`}
          />
        ))}
        <G transform={`rotate(${-heading} ${c} ${c}) rotate(${heading} ${c} ${northY})`}>
          <SvgText x={c} y={northY + 5} fill={colors.textMuted} fontSize={13} fontWeight="600" textAnchor="middle">
            N
          </SvgText>
        </G>
        <G transform={`rotate(${arrow} ${c} ${c})`}>
          <Path
            d={`M ${c} ${c - r * 0.68} L ${c + r * 0.27} ${c + r * 0.17} L ${c} ${c + r * 0.04} L ${c - r * 0.27} ${c + r * 0.17} Z`}
            fill={color}
          />
        </G>
        <Circle cx={c} cy={c} r={7} fill={colors.text} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'center' },
});
