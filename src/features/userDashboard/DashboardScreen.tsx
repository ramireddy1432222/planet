import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pressable } from '@/components/Pressable';
import { BrandColors } from '@/constants/colors';
import { ApiError, isApiConfigured } from '@/services/api';
import { initAgent, listAgents, sendChatMessage, type Agent } from '@/services/agentApi';
import { clearSession, getSessionUser } from '@/services/session';

/**
 * User dashboard: chat with an assigned agent. The agent runs in FastAPI; every
 * call goes through the Node backend (see services/agentApi.ts).
 */

type Message = {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  files?: { name: string; url: string }[];
};

const HEADER_BLUE = '#1E3A8A';

let nextId = 0;
const newId = () => `m${Date.now()}-${nextId++}`;

function errorText(e: unknown, fallback: string) {
  if (e instanceof ApiError) {
    if (e.status === 401) return 'Your session has ended. Please log in again.';
    return e.data.message || e.message || fallback;
  }
  return fallback;
}

export default function DashboardScreen() {
  const user = getSessionUser();

  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [agentsError, setAgentsError] = useState('');
  const [selected, setSelected] = useState<Agent | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionState, setSessionState] = useState<'idle' | 'starting' | 'ready' | 'failed'>('idle');
  const [sessionError, setSessionError] = useState('');

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const listRef = useRef<FlatList<Message>>(null);

  const loadAgents = useCallback(async () => {
    setAgentsLoading(true);
    setAgentsError('');
    try {
      const list = await listAgents();
      setAgents(list);
      setSelected((cur) => cur ?? list.find((a) => a.isDefault) ?? list[0] ?? null);
    } catch (e) {
      setAgentsError(errorText(e, 'Could not load your agents.'));
    } finally {
      setAgentsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isApiConfigured) loadAgents();
    else {
      setAgentsLoading(false);
      setAgentsError('The server address is not configured.');
    }
  }, [loadAgents]);

  const startSession = useCallback(async (agent: Agent) => {
    setSessionId(null);
    setSessionState('starting');
    setSessionError('');
    try {
      const session = await initAgent(agent._id);
      setSessionId(session.sessionId);
      setSessionState('ready');
    } catch (e) {
      setSessionState('failed');
      setSessionError(errorText(e, 'Failed to start chat session for this agent.'));
    }
  }, []);

  // A new agent gets a fresh session and an empty conversation.
  useEffect(() => {
    if (!selected) return;
    setMessages([]);
    startSession(selected);
  }, [selected, startSession]);

  const send = async () => {
    const text = input.trim();
    if (!text || !selected || !sessionId || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { id: newId(), sender: 'user', text }]);
    setSending(true);
    try {
      const reply = await sendChatMessage({ agentId: selected._id, sessionId, userPrompt: text });
      setMessages((prev) => [
        ...prev,
        reply.error && !reply.text
          ? { id: newId(), sender: 'system', text: reply.error }
          : { id: newId(), sender: 'bot', text: reply.text || '(No text in the reply)', files: reply.files },
      ]);
    } catch (e) {
      setMessages((prev) => [...prev, { id: newId(), sender: 'system', text: errorText(e, 'The agent did not answer.') }]);
    } finally {
      setSending(false);
    }
  };

  const logout = () => {
    clearSession();
    router.replace('/register');
  };

  const agentLabel = (a: Agent) => a.agentName || a.agentDesignation || 'Agent';
  const canSend = sessionState === 'ready' && !sending && input.trim().length > 0;

  const renderMessage = ({ item }: { item: Message }) => {
    const mine = item.sender === 'user';
    const system = item.sender === 'system';
    return (
      <View style={[styles.bubbleRow, mine ? styles.rowRight : styles.rowLeft]}>
        <View style={[styles.bubble, mine ? styles.userBubble : system ? styles.systemBubble : styles.botBubble]}>
          <Text selectable style={[styles.bubbleText, mine && styles.userText, system && styles.systemText]}>
            {item.text}
          </Text>
          {item.files?.map((f) => (
            <Pressable key={f.url} onPress={() => Linking.openURL(f.url)} accessibilityRole="link" style={styles.fileLink}>
              <SymbolView name={{ ios: 'doc', android: 'description', web: 'description' }} size={14} tintColor={BrandColors.primary} />
              <Text style={styles.fileText} numberOfLines={1}>
                {f.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {selected ? agentLabel(selected) : 'Botsplanet'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {sessionState === 'starting'
              ? 'Connecting to agent…'
              : sessionState === 'ready'
                ? 'Online'
                : sessionState === 'failed'
                  ? 'Not connected'
                  : user?.userName || user?.orgEmail || ''}
          </Text>
        </View>
        <Pressable onPress={logout} accessibilityRole="button" accessibilityLabel="Log out" hitSlop={8} style={styles.headerButton}>
          <SymbolView
            name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
            size={20}
            tintColor={BrandColors.white}
          />
        </Pressable>
      </View>

      {agents.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsBar} contentContainerStyle={styles.chips}>
          {agents.map((a) => {
            const active = a._id === selected?._id;
            return (
              <Pressable
                key={a._id}
                onPress={() => setSelected(a)}
                disabled={sending}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]} numberOfLines={1}>
                  {agentLabel(a)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        {agentsLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={BrandColors.primary} />
            <Text style={styles.muted}>Loading your agents…</Text>
          </View>
        ) : agentsError ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{agentsError}</Text>
            <Pressable onPress={loadAgents} accessibilityRole="button" style={styles.retry}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : !selected ? (
          <View style={styles.center}>
            <Text style={styles.muted}>No agents are assigned to your account yet.</Text>
          </View>
        ) : (
          <>
            {sessionState === 'failed' ? (
              <View style={styles.banner}>
                <Text style={styles.bannerText}>{sessionError}</Text>
                <Pressable onPress={() => startSession(selected)} accessibilityRole="button" hitSlop={8}>
                  <Text style={styles.retryText}>Retry</Text>
                </Pressable>
              </View>
            ) : null}

            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(m) => m.id}
              renderItem={renderMessage}
              contentContainerStyle={messages.length ? styles.list : styles.emptyList}
              onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.muted}>
                  {sessionState === 'ready' ? `Say hello to ${agentLabel(selected)}.` : 'Starting the chat…'}
                </Text>
              }
              ListFooterComponent={
                sending ? (
                  <View style={[styles.bubbleRow, styles.rowLeft]}>
                    <View style={[styles.bubble, styles.botBubble, styles.typing]}>
                      <ActivityIndicator size="small" color={BrandColors.primary} />
                      <Text style={styles.muted}>Thinking…</Text>
                    </View>
                  </View>
                ) : undefined
              }
            />

            <View style={styles.composer}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={sessionState === 'ready' ? 'Type a message…' : 'Waiting for the agent…'}
                placeholderTextColor={BrandColors.textMuted}
                editable={sessionState === 'ready' && !sending}
                multiline
                style={styles.input}
                accessibilityLabel="Message"
              />
              <Pressable
                onPress={send}
                disabled={!canSend}
                accessibilityRole="button"
                accessibilityLabel="Send"
                style={[styles.sendButton, !canSend && styles.sendDisabled]}>
                <SymbolView name={{ ios: 'paperplane.fill', android: 'send', web: 'send' }} size={18} tintColor={BrandColors.white} />
              </Pressable>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#F4F6FB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: HEADER_BLUE,
  },
  headerTitle: { color: BrandColors.white, fontSize: 17, fontWeight: '700' },
  headerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 },
  headerButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  chipsBar: { flexGrow: 0, backgroundColor: BrandColors.white, borderBottomWidth: 1, borderBottomColor: BrandColors.divider },
  chips: { gap: 8, paddingHorizontal: 12, paddingVertical: 10 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BrandColors.fieldBlueBorder,
    backgroundColor: BrandColors.white,
    maxWidth: 200,
  },
  chipActive: { backgroundColor: BrandColors.primary, borderColor: BrandColors.primary },
  chipText: { fontSize: 13, color: BrandColors.primary, fontWeight: '600' },
  chipTextActive: { color: BrandColors.white },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  muted: { color: BrandColors.textSecondary, fontSize: 13, textAlign: 'center' },
  errorText: { color: BrandColors.error, fontSize: 13, textAlign: 'center' },
  retry: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: BrandColors.primary },
  retryText: { color: BrandColors.primary, fontWeight: '600', fontSize: 13 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FDEDED',
  },
  bannerText: { flex: 1, color: '#5F2120', fontSize: 12 },
  list: { padding: 12, gap: 8 },
  emptyList: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  bubbleRow: { flexDirection: 'row' },
  rowLeft: { justifyContent: 'flex-start' },
  rowRight: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '85%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  userBubble: { backgroundColor: BrandColors.primary, borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: BrandColors.white, borderBottomLeftRadius: 4, boxShadow: '0px 1px 3px rgba(0,0,0,0.08)' },
  systemBubble: { backgroundColor: '#FDEDED' },
  bubbleText: { fontSize: 14, lineHeight: 20, color: BrandColors.textPrimary },
  userText: { color: BrandColors.white },
  systemText: { color: '#5F2120' },
  typing: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fileLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  fileText: { flexShrink: 1, color: BrandColors.primary, fontSize: 13, textDecorationLine: 'underline' },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 10,
    backgroundColor: BrandColors.white,
    borderTopWidth: 1,
    borderTopColor: BrandColors.divider,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 21,
    backgroundColor: BrandColors.fieldBlueBg,
    fontSize: 14,
    color: BrandColors.textPrimary,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { opacity: 0.4 },
});
