/**
 * Agent (FastAPI) features, reached through the Node backend like the web app does:
 *   GET  /bot_list              the signed-in user's agents
 *   GET  /agent/:agentId/init   backend -> FastAPI /agent/:id/init, returns the chat sessionId
 *   POST /chat                  backend -> FastAPI /agent/:id/chat, replies as server-sent events
 * Every call relies on the login cookie set by POST /auth/login.
 */
import api, { ApiError } from '@/services/api';

const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

export type Agent = {
  _id: string;
  agentName?: string | null;
  agentDesignation?: string | null;
  department?: string | null;
  expiresAt?: string | null;
  isDefault?: boolean;
  lastMessage?: { role?: string; text?: string } | null;
};

export type AgentSession = {
  sessionId: string;
  activityRouteMap?: Record<string, unknown>;
};

/** One piece of an agent reply, as the backend streams it (ChatAssistantController). */
export type ReplyEvent =
  | { type: 'text'; value: string }
  | { type: 'error'; value: string }
  | { type: 'image' | 'kpi' | 'document' | string; value: { previewUrl?: string; downloadUrl?: string; fileName?: string; text?: string } & Record<string, unknown> };

export type AgentReply = {
  text: string;
  files: { name: string; url: string }[];
  error?: string;
};

export async function listAgents(): Promise<Agent[]> {
  try {
    const res = await api.get<{ data?: Agent[] }>('/bot_list');
    return res.data?.data ?? [];
  } catch (e) {
    // The backend answers 404 when the user has no agents assigned.
    if (e instanceof ApiError && e.status === 404) return [];
    throw e;
  }
}

export async function initAgent(agentId: string): Promise<AgentSession> {
  const res = await api.get<AgentSession>(`/agent/${encodeURIComponent(agentId)}/init`);
  if (!res.data?.sessionId) throw new ApiError('The agent did not start a session.', res.status);
  return res.data;
}

/** Splits a server-sent-events body into its JSON `data:` payloads. */
function parseEvents(body: string): ReplyEvent[] {
  const events: ReplyEvent[] = [];
  for (const block of body.split(/\n\n+/)) {
    for (const line of block.split('\n')) {
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        events.push(JSON.parse(payload) as ReplyEvent);
      } catch {
        // Not JSON: ignore the line.
      }
    }
  }
  return events;
}

function toReply(events: ReplyEvent[]): AgentReply {
  const reply: AgentReply = { text: '', files: [] };
  for (const ev of events) {
    if (ev.type === 'text' && typeof ev.value === 'string') {
      reply.text += ev.value;
    } else if (ev.type === 'error' && typeof ev.value === 'string') {
      reply.error = ev.value;
    } else if (ev.value && typeof ev.value === 'object') {
      const v = ev.value as { previewUrl?: string; downloadUrl?: string; fileName?: string; text?: string };
      if (v.text) reply.text += (reply.text ? '\n\n' : '') + v.text;
      const url = v.previewUrl || v.downloadUrl;
      if (url) reply.files.push({ name: v.fileName || ev.type, url });
    }
  }
  return reply;
}

/**
 * Sends one message and waits for the whole reply. The backend streams it, but
 * React Native's fetch only hands over the body once the stream has ended, so
 * the reply appears in one piece.
 */
export async function sendChatMessage(params: {
  agentId: string;
  sessionId: string;
  userPrompt: string;
  conversationId?: string;
}): Promise<AgentReply> {
  if (!BASE_URL) throw new ApiError('The server address is not configured.', 0);

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'text/event-stream', 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
  } catch {
    throw new ApiError('Unable to reach the server. Check your connection and try again.', 0);
  }

  const body = await response.text();
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = JSON.parse(body) as { error?: string | { message?: string }; message?: string };
      message = (typeof data.error === 'string' ? data.error : data.error?.message) || data.message || message;
    } catch {
      // Not JSON: keep the status message.
    }
    if (response.status === 401) message = 'Your session has ended. Please log in again.';
    throw new ApiError(message, response.status);
  }
  return toReply(parseEvents(body));
}
