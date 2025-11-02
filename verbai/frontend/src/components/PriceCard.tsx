import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { GlassCard } from "./GlassCard";
import { colors, spacing } from "../theme";
import type { PriceData } from "../services/api";

interface PriceCardProps {
  price: PriceData | null;
}

export function PriceCard({ price }: PriceCardProps) {
  if (!price) {
    return (
      <GlassCard>
        <Text style={styles.placeholder}>No price lookup yet. Ask for a price to populate this card.</Text>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <View style={styles.row}>
        <Text style={styles.itemName}>{price.item}</Text>
        <Text style={styles.amount}>
          ${price.price.toFixed(2)} <Text style={styles.currency}>{price.currency}</Text>
        </Text>
      </View>
      <Text style={styles.asOf}>As of {price.asOf}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  itemName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    paddingRight: spacing.sm,
  },
  amount: {
    color: colors.accent,
    fontSize: 18,
    fontWeight: "700",
  },
  currency: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "500",
  },
  asOf: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  placeholder: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
