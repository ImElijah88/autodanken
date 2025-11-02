import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useContext, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Switch, Text, View } from "react-native";

import type { VerbAiContextValue } from "../App";
import { VerbAiContext } from "../App";
import { GlassCard } from "../components/GlassCard";
import { colors, spacing, typography } from "../theme";
import { fetchWatchlist, removeWatch, updateWatchAlert } from "../services/api";

export function WatchlistScreen() {
  const context = useContext(VerbAiContext) as VerbAiContextValue;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchWatchlist(context.uid);
      context.setWatchlist(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load watchlist");
    } finally {
      setLoading(false);
    }
  }, [context]);

  useFocusEffect(
    useCallback(() => {
      refresh().catch(() => undefined);
    }, [refresh]),
  );

  const handleToggleAlert = async (itemId: string, alertOn: boolean) => {
    const entry = context.watchlist.find((item) => item.itemId === itemId);
    if (!entry) {
      return;
    }
    try {
      await updateWatchAlert(entry, alertOn, context.uid);
      context.setWatchlist((prev) =>
        prev.map((item) => (item.itemId === itemId ? { ...item, alertOn } : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update alert status");
    }
  };

  const handleRemove = async (itemId: string) => {
    const entry = context.watchlist.find((item) => item.itemId === itemId);
    if (!entry) {
      return;
    }
    try {
      await removeWatch(entry, context.uid);
      context.setWatchlist((prev) => prev.filter((item) => item.itemId !== itemId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove watch");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Your Watchlist</Text>
        <Pressable onPress={refresh} style={styles.refreshButton}>
          <Text style={styles.refreshLabel}>Refresh</Text>
        </Pressable>
      </View>
      {loading ? <ActivityIndicator color={colors.accent} /> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <FlatList
        data={context.watchlist}
        keyExtractor={(item) => item.itemId}
        contentContainerStyle={context.watchlist.length === 0 ? styles.emptyList : undefined}
        ListEmptyComponent={!loading ? <Text style={styles.placeholder}>No items yet. Add one from Home.</Text> : null}
        renderItem={({ item }) => (
          <GlassCard style={styles.entryCard}>
            <View style={styles.entryHeader}>
              <Text style={styles.entryName}>{item.name}</Text>
              <Pressable style={styles.removeButton} onPress={() => handleRemove(item.itemId)}>
                <Text style={styles.removeLabel}>Remove</Text>
              </Pressable>
            </View>
            <Text style={styles.entryBody}>Target: ${item.target.toFixed(2)}</Text>
            <Text style={styles.entrySubtitle}>
              Last known: {item.lastKnownPrice ? `$${item.lastKnownPrice.toFixed(2)}` : "-"}
            </Text>
            <View style={styles.toggleRow}>
              <Text style={styles.entryBody}>Alerts</Text>
              <Switch value={item.alertOn} onValueChange={(value) => handleToggleAlert(item.itemId, value)} />
            </View>
          </GlassCard>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.md,
    backgroundColor: colors.background,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 24,
  },
  refreshButton: {
    borderColor: colors.accent,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  refreshLabel: {
    color: colors.accent,
    fontWeight: "600",
  },
  placeholder: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.lg,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },
  entryCard: {
    marginBottom: spacing.sm,
  },
  entryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  entryName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    paddingRight: spacing.sm,
  },
  entryBody: {
    color: colors.textSecondary,
    fontSize: 16,
  },
  entrySubtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: spacing.xs,
  },
  toggleRow: {
    marginTop: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  removeButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ff6b6b",
  },
  removeLabel: {
    color: "#ff6b6b",
    fontWeight: "600",
  },
  errorText: {
    color: "#ff6b6b",
    marginBottom: spacing.sm,
  },
});
