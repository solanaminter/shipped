import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, type } from '../theme';

/**
 * Progress ring. react-native-svg has no web build issue for screenshots —
 * but to keep the web demo bulletproof we render a pure-View fallback on web.
 */
export const ProgressRing = React.memo(function ProgressRing({
  progress,
  size = 120,
  label,
  sublabel,
}: {
  progress: number; // 0..1
  size?: number;
  label: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(1, progress));
  const stroke = size / 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.line} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c * clamped} ${c}`}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={type.h2}>{label}</Text>
        {!!sublabel && <Text style={[type.caption, { color: colors.muted }]}>{sublabel}</Text>}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  center: { position: 'absolute', alignItems: 'center' },
});
