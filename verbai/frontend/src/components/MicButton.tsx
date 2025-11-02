import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { colors, spacing } from "../theme";

interface MicButtonProps {
  onPress?: () => void;
}

export function MicButton({ onPress }: MicButtonProps) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.icon}>🎤</Text>
      <Text style={styles.label}>TODO voice capture</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: "rgba(212, 175, 55, 0.15)",
    borderColor: colors.accent,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  icon: {
    fontSize: 18,
    color: colors.accent,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: "500",
    textTransform: "uppercase",
    marginLeft: spacing.xs,
  },
});
