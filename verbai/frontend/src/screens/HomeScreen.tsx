import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useContext, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import type { VerbAiContextValue } from "../App";
import { VerbAiContext } from "../App";
import { MicButton } from "../components/MicButton";
import { PriceCard } from "../components/PriceCard";
import { GlassCard } from "../components/GlassCard";
import { colors, spacing, typography } from "../theme";
import { postIntent } from "../services/api";

type HomeScreenProps = NativeStackScreenProps<{ Home: undefined; Watchlist: undefined }, "Home">;

interface ChatMessage {
  id: string;
  role: "user" | "system";
  content: string;
}

export function HomeScreen({ navigation }: HomeScreenProps) {
  const context = useContext(VerbAiContext) as VerbAiContextValue;
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSend = useMemo(() => input.trim().length > 0 && !isSending, [input, isSending]);

  const appendMessage = (message: Omit<ChatMessage, "id">) => {
    setMessages((prev) => [...prev, { ...message, id: `${Date.now()}-${prev.length}` }]);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    appendMessage({ role: "user", content: trimmed });
    setInput("");
    setIsSending(true);
    setError(null);

    try {
      const response = await postIntent(trimmed, context.uid);
      appendMessage({ role: "system", content: response.message });

      if (response.latestPrice) {
        context.setLatestPrice(response.latestPrice);
      }

      if (response.watchlist) {
        context.setWatchlist(response.watchlist);
      } else if (response.data?.entry) {
        context.setWatchlist((prev) => {
          const existingIndex = prev.findIndex((item) => item.itemId === response.data?.entry?.itemId);
          if (response.intent === "unwatch") {
            return prev.filter((item) => item.itemId !== response.data?.entry?.itemId);
          }
          if (existingIndex === -1 && response.data?.entry) {
            return [...prev, response.data.entry].sort((a, b) => a.name.localeCompare(b.name));
          }
          if (existingIndex !== -1 && response.data?.entry) {
            const copy = prev.slice();
            copy[existingIndex] = response.data.entry;
            return copy;
          }
          return prev;
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error";
      setError(message);
      appendMessage({ role: "system", content: `Warning: ${message}` });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <Text style={styles.title}>VerbAI</Text>
        <Pressable onPress={() => navigation.navigate("Watchlist")} style={styles.watchlistButton}>
          <Text style={styles.watchlistLabel}>Watchlist</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <PriceCard price={context.latestPrice} />
      </View>

      <View style={styles.chatSection}>
        <Text style={styles.sectionTitle}>Conversation</Text>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <GlassCard style={[styles.messageCard, item.role === "user" ? styles.userMessage : styles.systemMessage]}>
              <Text style={styles.messageRole}>{item.role === "user" ? "You" : "VerbAI"}</Text>
              <Text style={styles.messageText}>{item.content}</Text>
            </GlassCard>
          )}
          ListEmptyComponent={<Text style={styles.placeholder}>Ask about an item to get started.</Text>}
          contentContainerStyle={messages.length === 0 ? styles.emptyList : undefined}
        />
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="price Huntsman Knife Fade"
          placeholderTextColor={colors.textSecondary}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          editable={!isSending}
        />
        <Pressable style={[styles.sendButton, !canSend && styles.sendButtonDisabled]} onPress={handleSend} disabled={!canSend}>
          {isSending ? <ActivityIndicator color={colors.background} /> : <Text style={styles.sendLabel}>Send</Text>}
        </Pressable>
      </View>

      <View style={styles.micRow}>
        <MicButton onPress={() => appendMessage({ role: "system", content: "TODO: voice capture is not implemented yet." })} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  title: {
    ...typography.heading,
    fontSize: 28,
  },
  watchlistButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderColor: colors.accent,
    borderRadius: 999,
    borderWidth: 1,
  },
  watchlistLabel: {
    color: colors.accent,
    fontWeight: "600",
  },
  section: {
    marginBottom: spacing.lg,
  },
  chatSection: {
    flex: 1,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    marginBottom: spacing.sm,
  },
  messageCard: {
    marginBottom: spacing.sm,
  },
  userMessage: {
    borderColor: "rgba(212, 175, 55, 0.35)",
  },
  systemMessage: {
    borderColor: colors.border,
  },
  messageRole: {
    color: colors.accent,
    fontSize: 14,
    marginBottom: spacing.xs,
  },
  messageText: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 20,
  },
  placeholder: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: spacing.md,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderColor: colors.border,
    borderWidth: 1,
    color: colors.textPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sendButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  sendButtonDisabled: {
    opacity: 0.4,
  },
  sendLabel: {
    color: colors.background,
    fontWeight: "600",
  },
  micRow: {
    alignItems: "center",
    marginVertical: spacing.lg,
  },
  errorText: {
    color: "#ff6b6b",
    marginTop: spacing.sm,
  },
});
