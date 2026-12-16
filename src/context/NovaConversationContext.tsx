import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { isLevelCompleted, levels } from '../data/loadCurriculum';
import type {
  NovaChatMessage,
  NovaConversation,
  NovaLearningMemory,
  UserProfile,
} from '../types/curriculum';
import {
  db,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  OperationType,
  logFirestoreError,
} from '../utils/firebase';
import { serializeForFirestore } from '../utils/firestoreSerialize';

const GUEST_CONVOS_KEY = 'secondbell.nova.conversations.v1';
const GUEST_MSGS_KEY = 'secondbell.nova.messages.v1';
const GUEST_MEMORY_KEY = 'secondbell.nova.memory.v1';

export type NovaConnectionStatus =
  | 'live'
  | 'connecting'
  | 'fallback'
  | 'quota_exhausted'
  | 'offline';

interface NovaContextValue {
  conversations: NovaConversation[];
  activeConversation: NovaConversation | null;
  activeConversationId: string;
  messages: NovaChatMessage[];
  learningMemory: NovaLearningMemory;
  isGenerating: boolean;
  connectionStatus: NovaConnectionStatus;
  statusMessage: string;
  selectConversation: (id: string) => void;
  createNewConversation: (levelId?: string, initialTitle?: string) => string;
  deleteConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, newTitle: string) => Promise<void>;
  sendMessage: (
    text: string,
    context?: { levelId?: string; mode?: string }
  ) => Promise<void>;
  stopGeneration: () => void;
  retryLastMessage: () => Promise<void>;
  regenerateLastResponse: () => Promise<void>;
  toggleBookmarkMessage: (messageId: string) => void;
  updateLearningMemory: (updates: Partial<NovaLearningMemory>) => void;
  clearLearningMemory: () => void;
  ensureNovaReady: () => void;
}

const DEFAULT_MEMORY: NovaLearningMemory = {
  preferredStyle: 'simple',
  programmingLanguage: 'Python',
  careerObjective: 'Software Engineer',
  revisionTopics: [],
  enabled: true,
  lastUpdated: new Date().toISOString(),
};

const NovaContext = createContext<NovaContextValue | null>(null);

export function useNova() {
  const ctx = useContext(NovaContext);
  if (!ctx) {
    throw new Error('useNova must be used within a NovaProvider');
  }
  return ctx;
}

function dedupeAndSortMessages(list: NovaChatMessage[]): NovaChatMessage[] {
  const seen = new Map<string, NovaChatMessage>();
  for (const item of list) {
    if (!item || !item.id || typeof item.text !== 'string') continue;
    seen.set(item.id, item);
  }
  return Array.from(seen.values()).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

function summarizeExperience(user: UserProfile): string {
  const parts: string[] = [];
  if (user.studentBackground?.previousExperience) {
    parts.push(`experience=${user.studentBackground.previousExperience}`);
  }
  if (user.studentBackground?.familiarLanguages?.length) {
    parts.push(`familiar=${user.studentBackground.familiarLanguages.join(', ')}`);
  }
  if (user.studentBackground?.projectExperience) {
    parts.push(`projects=${user.studentBackground.projectExperience}`);
  }
  return parts.join('; ');
}

interface NovaProviderProps {
  user: UserProfile;
  children: ReactNode;
}

export function NovaProvider({ user, children }: NovaProviderProps) {
  const [conversations, setConversations] = useState<NovaConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string>('');
  const [messages, setMessages] = useState<NovaChatMessage[]>([]);
  const [learningMemory, setLearningMemory] = useState<NovaLearningMemory>(() => {
    try {
      const raw = window.localStorage.getItem(GUEST_MEMORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
    return { ...DEFAULT_MEMORY, careerObjective: user.role || 'Software Engineer' };
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [novaActivated, setNovaActivated] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<NovaConnectionStatus>('connecting');
  const [statusMessage, setStatusMessage] = useState('Checking assistant status...');
  const abortControllerRef = useRef<AbortController | null>(null);
  const healthCheckedRef = useRef(false);
  const activeUid = user.uid;
  const prevUidRef = useRef<string | undefined>(activeUid);
  const messagesRef = useRef<NovaChatMessage[]>(messages);
  messagesRef.current = messages;

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Reset in-memory conversation state immediately on logout or account switch to avoid data leakage
  useEffect(() => {
    if (prevUidRef.current !== activeUid) {
      prevUidRef.current = activeUid;
      abortControllerRef.current?.abort();
      setIsGenerating(false);
      setConversations([]);
      setActiveConversationId('');
      setMessages([]);
      if (!activeUid) {
        try {
          const raw = window.localStorage.getItem(GUEST_MEMORY_KEY);
          if (raw) {
            setLearningMemory(JSON.parse(raw) as NovaLearningMemory);
            return;
          }
        } catch {
          // fallback
        }
      }
      setLearningMemory({
        ...DEFAULT_MEMORY,
        careerObjective: user.role || 'Software Engineer',
      });
    }
  }, [activeUid, user.role]);

  const ensureNovaReady = useCallback(() => {
    setNovaActivated(true);
  }, []);

  // Check server AI/offline availability lazily once NOVA is opened or visited
  useEffect(() => {
    if (!novaActivated || healthCheckedRef.current) return;
    healthCheckedRef.current = true;
    let cancelled = false;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean; geminiModel?: string }) => {
        if (cancelled) return;
        if (data.geminiConfigured) {
          setConnectionStatus('live');
          setStatusMessage(`Live AI (${data.geminiModel || 'Gemini'})`);
        } else {
          setConnectionStatus('fallback');
          setStatusMessage('Offline Study Assistant');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConnectionStatus('offline');
          setStatusMessage('Offline Study Assistant');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [novaActivated]);

  // Restore learning memory
  useEffect(() => {
    if (!novaActivated) return;
    let isCancelled = false;

    async function loadLearningMemory() {
      if (activeUid) {
        try {
          const memSnap = await getDoc(doc(db, 'users', activeUid, 'learningMemory', 'preferences'));
          if (!isCancelled) {
            if (memSnap.exists()) {
              const cloudMem = memSnap.data() as Partial<NovaLearningMemory>;
              setLearningMemory({
                ...DEFAULT_MEMORY,
                ...cloudMem,
                careerObjective: cloudMem.careerObjective || user.role || 'Software Engineer',
              });
            } else {
              setLearningMemory({
                ...DEFAULT_MEMORY,
                careerObjective: user.role || 'Software Engineer',
              });
            }
          }
        } catch (err) {
          console.warn('Could not load cloud learning memory:', err);
        }
      } else {
        try {
          const raw = window.localStorage.getItem(GUEST_MEMORY_KEY);
          if (raw && !isCancelled) {
            setLearningMemory(JSON.parse(raw) as NovaLearningMemory);
            return;
          }
        } catch {
          // ignore
        }
        if (!isCancelled) {
          setLearningMemory({
            ...DEFAULT_MEMORY,
            careerObjective: user.role || 'Software Engineer',
          });
        }
      }
    }

    void loadLearningMemory();

    return () => {
      isCancelled = true;
    };
  }, [novaActivated, activeUid, user.role]);

  // Load conversations based on Auth State (deferred until NOVA activated)
  useEffect(() => {
    if (!novaActivated) return;
    let isCancelled = false;

    function loadGuestConversations() {
      try {
        const raw = window.localStorage.getItem(GUEST_CONVOS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as NovaConversation[];
          if (parsed.length > 0 && !isCancelled) {
            setConversations(parsed);
            setActiveConversationId((curr) =>
              curr && parsed.some((c) => c.id === curr) ? curr : parsed[0].id
            );
            return;
          }
        }
      } catch {
        // ignore
      }

      if (isCancelled) return;
      const defaultId = 'guest-session-1';
      const defaultConv: NovaConversation = {
        id: defaultId,
        title: 'NOVA Study Companion',
        levelId: user.last || 'P1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messageCount: 1,
      };
      setConversations([defaultConv]);
      setActiveConversationId(defaultId);
    }

    async function loadConversations() {
      if (activeUid) {
        try {
          const colRef = collection(db, 'users', activeUid, 'mentorConversations');
          const q = query(colRef, orderBy('updatedAt', 'desc'), limit(50));
          const snap = await getDocs(q);

          if (!isCancelled) {
            const list: NovaConversation[] = [];
            snap.forEach((d) => {
              list.push(d.data() as NovaConversation);
            });

            if (list.length > 0) {
              setConversations(list);
              setActiveConversationId((curr) =>
                curr && list.some((c) => c.id === curr) ? curr : list[0].id
              );
            } else {
              const defaultId = `conv-${Date.now()}`;
              const defaultConv: NovaConversation = {
                id: defaultId,
                title: `${user.role || 'Explorer'} Study Session`,
                levelId: user.last || 'P1',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                messageCount: 1,
              };
              setConversations([defaultConv]);
              setActiveConversationId(defaultId);
              const convPath = `users/${activeUid}/mentorConversations/${defaultId}`;
              void setDoc(
                doc(db, 'users', activeUid, 'mentorConversations', defaultId),
                serializeForFirestore(defaultConv),
                { merge: true }
              ).catch((err) => {
                logFirestoreError(err, OperationType.WRITE, convPath);
              });
            }
          }
        } catch (err) {
          logFirestoreError(err, OperationType.LIST, `users/${activeUid}/mentorConversations`);
          loadGuestConversations();
        }
      } else {
        loadGuestConversations();
      }
    }

    void loadConversations();

    return () => {
      isCancelled = true;
    };
  }, [novaActivated, activeUid, user.role, user.last]);

  // Load messages for active conversation cleanly with deduplication
  useEffect(() => {
    if (!activeConversationId) return;
    let isCancelled = false;

    const createWelcomeMessage = (): NovaChatMessage => ({
      id: `welcome-${activeConversationId}`,
      conversationId: activeConversationId,
      sender: 'nova',
      text: `Hi! I'm NOVA, your study companion in SECOND BELL. Ask me to explain a concept, walk through an example, give a progressive hint, or help plan your next quest.`,
      timestamp: new Date().toISOString(),
      model: 'nova-welcome',
    });

    function loadGuestMessages() {
      try {
        const raw = window.localStorage.getItem(`${GUEST_MSGS_KEY}_${activeConversationId}`);
        if (raw && !isCancelled) {
          const parsed = dedupeAndSortMessages(JSON.parse(raw) as NovaChatMessage[]);
          setMessages(parsed.length > 0 ? parsed : [createWelcomeMessage()]);
          return;
        }
      } catch {
        // ignore
      }
      if (!isCancelled) {
        setMessages([createWelcomeMessage()]);
      }
    }

    async function loadMessages() {
      if (activeUid) {
        try {
          const colRef = collection(
            db,
            'users',
            activeUid,
            'mentorConversations',
            activeConversationId,
            'messages'
          );
          const q = query(colRef, orderBy('timestamp', 'asc'), limit(100));
          const snap = await getDocs(q);

          if (!isCancelled) {
            const list: NovaChatMessage[] = [];
            snap.forEach((d) => {
              list.push(d.data() as NovaChatMessage);
            });
            const cleaned = dedupeAndSortMessages(list);
            setMessages(cleaned.length > 0 ? cleaned : [createWelcomeMessage()]);
          }
        } catch {
          loadGuestMessages();
        }
      } else {
        loadGuestMessages();
      }
    }

    void loadMessages();

    return () => {
      isCancelled = true;
    };
  }, [activeConversationId, activeUid]);

  // Persist guest conversations
  useEffect(() => {
    if (!activeUid && conversations.length > 0) {
      try {
        window.localStorage.setItem(GUEST_CONVOS_KEY, JSON.stringify(conversations));
      } catch {
        // ignore
      }
    }
  }, [conversations, activeUid]);

  // Persist guest messages
  useEffect(() => {
    if (!activeUid && activeConversationId && messages.length > 0) {
      try {
        window.localStorage.setItem(
          `${GUEST_MSGS_KEY}_${activeConversationId}`,
          JSON.stringify(messages)
        );
      } catch {
        // ignore
      }
    }
  }, [messages, activeConversationId, activeUid]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) || conversations[0] || null;

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
  }, []);

  const createNewConversation = useCallback(
    (levelId?: string, initialTitle?: string): string => {
      const newId = `conv-${Date.now()}`;
      const newConv: NovaConversation = {
        id: newId,
        title: initialTitle || (levelId ? `${levelId} Study Session` : 'New Study Session'),
        levelId: levelId || user.last || 'P1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messageCount: 0,
      };

      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newId);
      setMessages([]);

      if (activeUid) {
        const convPath = `users/${activeUid}/mentorConversations/${newId}`;
        void setDoc(
          doc(db, 'users', activeUid, 'mentorConversations', newId),
          serializeForFirestore(newConv),
          { merge: true }
        ).catch((err) => {
          logFirestoreError(err, OperationType.WRITE, convPath);
        });
      }

      return newId;
    },
    [activeUid, user.last]
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        const remaining = conversations.filter((c) => c.id !== id);
        if (remaining.length > 0) {
          setActiveConversationId(remaining[0].id);
        } else {
          createNewConversation();
        }
      }

      if (activeUid) {
        const convPath = `users/${activeUid}/mentorConversations/${id}`;
        try {
          await deleteDoc(doc(db, 'users', activeUid, 'mentorConversations', id));
        } catch (err) {
          logFirestoreError(err, OperationType.DELETE, convPath);
        }
      } else {
        window.localStorage.removeItem(`${GUEST_MSGS_KEY}_${id}`);
      }
    },
    [activeConversationId, activeUid, conversations, createNewConversation]
  );

  const renameConversation = useCallback(
    async (id: string, newTitle: string) => {
      const trimmed = newTitle.trim().slice(0, 100);
      if (!trimmed) return;

      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: trimmed, updatedAt: new Date().toISOString() } : c))
      );

      if (activeUid) {
        const convPath = `users/${activeUid}/mentorConversations/${id}`;
        try {
          await setDoc(
            doc(db, 'users', activeUid, 'mentorConversations', id),
            serializeForFirestore({ title: trimmed, updatedAt: new Date().toISOString() }),
            { merge: true }
          );
        } catch (err) {
          logFirestoreError(err, OperationType.UPDATE, convPath);
        }
      }
    },
    [activeUid]
  );

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsGenerating(false);
    }
  }, []);

  const buildStudentContextPayload = useCallback(
    (levelId: string) => {
      const completedLevelIds = levels
        .filter((l) => isLevelCompleted(l.id, user))
        .map((l) => l.id);
      const passedQuizLevelIds = Object.entries(user.scores ?? {})
        .filter(([, score]) => score >= 4)
        .map(([id]) => id);
      const matchingDraft = Object.values(user.arenaDrafts ?? {}).find(
        (d) => d?.key.startsWith(`${levelId}-`) && Boolean(d.lastError)
      );

      return {
        preferredStyle: learningMemory.enabled ? learningMemory.preferredStyle : 'simple',
        programmingLanguage: learningMemory.enabled ? learningMemory.programmingLanguage : 'Python',
        careerObjective: user.role || learningMemory.careerObjective || 'Software developer',
        exploringBeforeDeciding: Boolean(user.exploringBeforeDeciding),
        experienceSummary: summarizeExperience(user),
        completedLevelIds,
        passedQuizLevelIds,
        revisionTopics: learningMemory.enabled ? learningMemory.revisionTopics : [],
        lastError: matchingDraft?.lastError,
        personalizationEnabled: learningMemory.enabled,
      };
    },
    [learningMemory, user]
  );

  const requestNovaReply = useCallback(
    async (
      convId: string,
      promptText: string,
      historySource: NovaChatMessage[],
      context?: { levelId?: string; mode?: string }
    ) => {
      setIsGenerating(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const resolvedLevelId = context?.levelId || activeConversation?.levelId || user.last || 'P1';
      const historyPayload = historySource
        .filter((m) => m.model !== 'nova-welcome')
        .slice(-10)
        .map((m) => ({ sender: m.sender, text: m.text }));

      try {
        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: promptText,
            history: historyPayload,
            lessonContext: {
              levelId: resolvedLevelId,
              mode: context?.mode || 'general',
            },
            studentContext: buildStudentContextPayload(resolvedLevelId),
          }),
        });

        const data = (await res.json()) as {
          configured?: boolean;
          live?: boolean;
          connectionMode?: 'live' | 'offline_assistant' | 'quota_exhausted';
          statusReason?: string;
          model?: string;
          reply?: string;
          error?: string;
        };

        const replyText =
          data.reply ||
          data.error ||
          'I could not complete that request right now. Please try asking again.';

        const novaMsgId = `msg-nova-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const isLive = data.live === true && data.connectionMode === 'live';
        const isQuota =
          data.connectionMode === 'quota_exhausted' || data.statusReason === 'quota_exhausted';

        const novaMsg: NovaChatMessage = {
          id: novaMsgId,
          conversationId: convId,
          sender: 'nova',
          text: replyText,
          timestamp: new Date().toISOString(),
          model: isLive ? data.model || 'gemini-live' : 'offline-study-assistant',
          ...(context?.levelId ? { contextLevelId: context.levelId } : {}),
        };

        setMessages((prev) => dedupeAndSortMessages([...prev, novaMsg]));

        if (isLive) {
          setConnectionStatus('live');
          setStatusMessage(`Live AI (${data.model || 'Gemini'})`);
        } else if (isQuota) {
          setConnectionStatus('quota_exhausted');
          setStatusMessage('Quota Limit · Offline Study Assistant');
        } else {
          setConnectionStatus('fallback');
          setStatusMessage('Offline Study Assistant');
        }

        if (activeUid) {
          const msgPath = `users/${activeUid}/mentorConversations/${convId}/messages/${novaMsgId}`;
          void setDoc(
            doc(db, 'users', activeUid, 'mentorConversations', convId, 'messages', novaMsgId),
            serializeForFirestore(novaMsg),
            { merge: true }
          ).catch((err) => {
            logFirestoreError(err, OperationType.WRITE, msgPath);
          });
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        const fallbackMsgId = `msg-err-${Date.now()}`;
        const fallbackMsg: NovaChatMessage = {
          id: fallbackMsgId,
          conversationId: convId,
          sender: 'nova',
          text: 'I could not reach the study server right now, so responses are temporarily paused. Check your connection and try again.',
          timestamp: new Date().toISOString(),
          model: 'offline-study-assistant',
        };

        setMessages((prev) => dedupeAndSortMessages([...prev, fallbackMsg]));
        setConnectionStatus('offline');
        setStatusMessage('Offline · Server Unreachable');
      } finally {
        setIsGenerating(false);
        abortControllerRef.current = null;
      }
    },
    [activeConversation?.levelId, activeUid, buildStudentContextPayload, user.last]
  );

  const sendMessage = useCallback(
    async (text: string, context?: { levelId?: string; mode?: string }) => {
      const trimmed = text.trim();
      if (!trimmed || isGenerating) return;

      const convId = activeConversationId || createNewConversation(context?.levelId);
      const userMsgId = `msg-user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const resolvedUserLevelId = context?.levelId || activeConversation?.levelId;
      const userMsg: NovaChatMessage = {
        id: userMsgId,
        conversationId: convId,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
        ...(resolvedUserLevelId ? { contextLevelId: resolvedUserLevelId } : {}),
      };

      const priorHistory = messagesRef.current;
      setMessages((prev) => dedupeAndSortMessages([...prev, userMsg]));

      if (activeUid) {
        const msgPath = `users/${activeUid}/mentorConversations/${convId}/messages/${userMsgId}`;
        void setDoc(
          doc(db, 'users', activeUid, 'mentorConversations', convId, 'messages', userMsgId),
          serializeForFirestore(userMsg),
          { merge: true }
        ).catch((err) => {
          logFirestoreError(err, OperationType.WRITE, msgPath);
        });
      }

      if (priorHistory.filter((m) => m.sender === 'user').length === 0) {
        const autoTitle = trimmed.length > 38 ? `${trimmed.slice(0, 36)}...` : trimmed;
        void renameConversation(convId, autoTitle);
      }

      await requestNovaReply(convId, trimmed, priorHistory, context);
    },
    [
      activeConversation?.levelId,
      activeConversationId,
      activeUid,
      createNewConversation,
      isGenerating,
      renameConversation,
      requestNovaReply,
    ]
  );

  const regenerateLastResponse = useCallback(async () => {
    if (isGenerating) return;
    const currentMsgs = messagesRef.current;
    const lastUserIdx = (() => {
      for (let i = currentMsgs.length - 1; i >= 0; i--) {
        if (currentMsgs[i].sender === 'user') return i;
      }
      return -1;
    })();
    if (lastUserIdx === -1) return;

    const lastUserMsg = currentMsgs[lastUserIdx];
    const convId = lastUserMsg.conversationId || activeConversationId;
    const truncated = currentMsgs.slice(0, lastUserIdx + 1);
    const removedNovaMsgs = currentMsgs.slice(lastUserIdx + 1);
    setMessages(truncated);

    if (activeUid) {
      for (const oldMsg of removedNovaMsgs) {
        void deleteDoc(
          doc(db, 'users', activeUid, 'mentorConversations', convId, 'messages', oldMsg.id)
        ).catch(() => {
          // ignore cleanup failure
        });
      }
    }

    await requestNovaReply(convId, lastUserMsg.text, truncated.slice(0, lastUserIdx), {
      levelId: lastUserMsg.contextLevelId,
    });
  }, [activeConversationId, activeUid, isGenerating, requestNovaReply]);

  const retryLastMessage = useCallback(async () => {
    await regenerateLastResponse();
  }, [regenerateLastResponse]);

  const toggleBookmarkMessage = useCallback(
    (messageId: string) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== messageId) return m;
          const updated: NovaChatMessage = { ...m, isBookmarked: !m.isBookmarked };
          if (activeUid && activeConversationId && m.model !== 'nova-welcome') {
            const msgPath = `users/${activeUid}/mentorConversations/${activeConversationId}/messages/${m.id}`;
            void setDoc(
              doc(
                db,
                'users',
                activeUid,
                'mentorConversations',
                activeConversationId,
                'messages',
                m.id
              ),
              serializeForFirestore({ isBookmarked: updated.isBookmarked }),
              { merge: true }
            ).catch((err) => {
              logFirestoreError(err, OperationType.WRITE, msgPath);
            });
          }
          return updated;
        })
      );
    },
    [activeConversationId, activeUid]
  );

  const updateLearningMemory = useCallback(
    (updates: Partial<NovaLearningMemory>) => {
      setLearningMemory((prev) => {
        const next = { ...prev, ...updates, lastUpdated: new Date().toISOString() };
        try {
          window.localStorage.setItem(GUEST_MEMORY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        if (activeUid) {
          const memPath = `users/${activeUid}/learningMemory/preferences`;
          void setDoc(
            doc(db, 'users', activeUid, 'learningMemory', 'preferences'),
            serializeForFirestore(next),
            { merge: true }
          ).catch((err) => {
            logFirestoreError(err, OperationType.WRITE, memPath);
          });
        }
        return next;
      });
    },
    [activeUid]
  );

  const clearLearningMemory = useCallback(() => {
    const fresh = { ...DEFAULT_MEMORY, careerObjective: user.role || 'Software Engineer' };
    setLearningMemory(fresh);
    try {
      window.localStorage.removeItem(GUEST_MEMORY_KEY);
    } catch {
      // ignore
    }
    if (activeUid) {
      const memPath = `users/${activeUid}/learningMemory/preferences`;
      void setDoc(
        doc(db, 'users', activeUid, 'learningMemory', 'preferences'),
        serializeForFirestore(fresh),
        { merge: true }
      ).catch((err) => {
        logFirestoreError(err, OperationType.WRITE, memPath);
      });
    }
  }, [activeUid, user.role]);

  const value = useMemo<NovaContextValue>(
    () => ({
      conversations,
      activeConversation,
      activeConversationId,
      messages,
      learningMemory,
      isGenerating,
      connectionStatus,
      statusMessage,
      selectConversation,
      createNewConversation,
      deleteConversation,
      renameConversation,
      sendMessage,
      stopGeneration,
      retryLastMessage,
      regenerateLastResponse,
      toggleBookmarkMessage,
      updateLearningMemory,
      clearLearningMemory,
      ensureNovaReady,
    }),
    [
      conversations,
      activeConversation,
      activeConversationId,
      messages,
      learningMemory,
      isGenerating,
      connectionStatus,
      statusMessage,
      selectConversation,
      createNewConversation,
      deleteConversation,
      renameConversation,
      sendMessage,
      stopGeneration,
      retryLastMessage,
      regenerateLastResponse,
      toggleBookmarkMessage,
      updateLearningMemory,
      clearLearningMemory,
      ensureNovaReady,
    ]
  );

  return <NovaContext.Provider value={value}>{children}</NovaContext.Provider>;
}
