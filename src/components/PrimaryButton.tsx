import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { colors, radius, spacing, type } from '../theme';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'accent' | 'ghost' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  small?: boolean;
}

export function PrimaryButton({ title, onPress, variant = 'primary', disabled, loading, style, small }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        small && styles.small,
        variant === 'primary' && styles.primary,
        variant === 'accent' && styles.accent,
        variant === 'ghost' && styles.ghost,
        variant === 'outline' && styles.outline,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text
          style={[
            small ? type.smallBold : type.bodyBold,
            variant === 'ghost' || variant === 'outline' ? { color: colors.primary } : { color: colors.white },
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  primary: { backgroundColor: colors.primaryDeep },
  accent: { backgroundColor: colors.accent },
  ghost: { backgroundColor: colors.primarySoft },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.primary },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },
});
