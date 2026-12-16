import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  NovaChatMessage,
  NovaConversation,
  NovaLearningMemory,
  UserProfile,
} from '../types/curriculum';
import {
  auth,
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
} from '../utils/firebase';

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
  toggleBookmarkMessage: (messageId: string) => void;
  updateLearningMemory: (updates: Partial<NovaLearningMemory>) => void;
  clearLearningMemory: () => void;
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
  const [connectionStatus, setConnectionStatus] = useState<NovaConnectionStatus>('live');
  const [statusMessage, setStatusMessage] = useState('NOVA Ready (Gemini 3.5)');
  const abortControllerRef = useRef<AbortController | null>(null);

  const activeUid = user.uid;

  // 0. Load Learning Memory from Firestore when authenticated (preserving existing cloud records)
  useEffect(() => {
    let isCancelled = false;

    async function loadLearningMemory() {
      if (!activeUid) return;
      try {
        const memRef = doc(db, 'users', activeUid, 'learningMemory', 'preferences');
        const snap = await getDoc(memRef);
        if (!isCancelled && snap.exists()) {
          const data = snap.data() as Partial<NovaLearningMemory>;
          const validStyle =
            data.preferredStyle === 'simple' ||
            data.preferredStyle === 'analogies' ||
            data.preferredStyle === 'rigorous' ||
            data.preferredStyle === 'socratic'
              ? data.preferredStyle
              : DEFAULT_MEMORY.preferredStyle;
          const loaded: NovaLearningMemory = {
            preferredStyle: validStyle,
            programmingLanguage:
              typeof data.programmingLanguage === 'string' && data.programmingLanguage.trim()
                ? data.programmingLanguage.trim().slice(0, 60)
                : DEFAULT_MEMORY.programmingLanguage,
            careerObjective:
              typeof data.careerObjective === 'string' && data.careerObjective.trim()
                ? data.careerObjective.trim().slice(0, 100)
                : user.role || DEFAULT_MEMORY.careerObjective,
            revisionTopics: Array.isArray(data.revisionTopics)
              ? data.revisionTopics
                  .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
                  .map((t) => t.trim().slice(0, 80))
                  .slice(0, 30)
              : [],
            enabled: typeof data.enabled === 'boolean' ? data.enabled : true,
            lastUpdated:
              typeof data.lastUpdated === 'string'
                ? data.lastUpdated.slice(0, 64)
                : new Date().toISOString(),
          };
          setLearningMemory(loaded);
          try {
            window.localStorage.setItem(GUEST_MEMORY_KEY, JSON.stringify(loaded));
          } catch {
            // ignore cache write failure
          }
        }
      } catch (err) {
        console.warn('Firestore learningMemory load error, retaining local memory:', err);
      }
    }

    void loadLearningMemory();
    return () => {
      isCancelled = true;
    };
  }, [activeUid, user.role]);

  // 1. Initial Load of Conversations based on Auth State
  useEffect(() => {
    let isCancelled = false;

    async function loadConversations() {
      if (activeUid) {
        // Authenticated Student: Load from Firestore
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
              setActiveConversationId(list[0].id);
            } else {
              // Create default welcome conversation in Firestore
              const defaultId = `conv-${Date.now()}`;
              const defaultConv: NovaConversation = {
                id: defaultId,
                title: `${user.role || 'Explorer'} Welcome Session`,
                levelId: user.last || 'P1',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                messageCount: 1,
              };
              setConversations([defaultConv]);
              setActiveConversationId(defaultId);
              void setDoc(doc(db, 'users', activeUid, 'mentorConversations', defaultId), defaultConv);
            }
          }
        } catch (err) {
          console.warn('Firestore mentor load error, falling back to local memory:', err);
          loadGuestConversations();
        }
      } else {
        loadGuestConversations();
      }
    }

    function loadGuestConversations() {
      try {
        const raw = window.localStorage.getItem(GUEST_CONVOS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as NovaConversation[];
          if (parsed.length > 0) {
            setConversations(parsed);
            setActiveConversationId(parsed[0].id);
            return;
          }
        }
      } catch {
        // ignore
      }

      // Default initial guest session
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

    void loadConversations();

    return () => {
      isCancelled = true;
    };
  }, [activeUid, user.role, user.last]);

  // 2. Load Messages when Active Conversation changes
  useEffect(() => {
    if (!activeConversationId) return;
    let isCancelled = false;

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

            if (list.length > 0) {
              setMessages(list);
            } else {
              setMessages([
                {
                  id: 'init-msg',
                  conversationId: activeConversationId,
                  sender: 'nova',
                  text: `Hello ${user.name || 'Explorer'}! I am NOVA. Ask me a concept question, request progressive hints, or explore your study plan.`,
                  timestamp: new Date().toISOString(),
                  model: 'gemini-3.5-flash-lite',
                },
              ]);
            }
          }
        } catch {
          loadGuestMessages();
        }
      } else {
        loadGuestMessages();
      }
    }

    function loadGuestMessages() {
      try {
        const raw = window.localStorage.getItem(`${GUEST_MSGS_KEY}_${activeConversationId}`);
        if (raw) {
          const parsed = JSON.parse(raw) as NovaChatMessage[];
          setMessages(parsed);
          return;
        }
      } catch {
        // ignore
      }

      setMessages([
        {
          id: 'welcome-msg',
          conversationId: activeConversationId,
          sender: 'nova',
          text: `Hello ${user.name || 'Explorer'}! I am NOVA, your learning companion. Ask me a concept question, request progressive hints, or explore your roadmap.`,
          timestamp: new Date().toISOString(),
          model: 'gemini-3.5-flash-lite',
        },
      ]);
    }

    void loadMessages();

    return () => {
      isCancelled = true;
    };
  }, [activeConversationId, activeUid, user.name]);

  // Persist guest conversations to localStorage
  useEffect(() => {
    if (!activeUid && conversations.length > 0) {
      try {
        window.localStorage.setItem(GUEST_CONVOS_KEY, JSON.stringify(conversations));
      } catch {
        // ignore
      }
    }
  }, [conversations, activeUid]);

  // Persist guest messages to localStorage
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
        title: initialTitle || (levelId ? `Lesson ${levelId} Exploration` : 'New Study Session'),
        levelId: levelId || user.last || 'P1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messageCount: 0,
      };

      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(newId);
      setMessages([]);

      if (activeUid) {
        void setDoc(doc(db, 'users', activeUid, 'mentorConversations', newId), newConv);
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
        try {
          await deleteDoc(doc(db, 'users', activeUid, 'mentorConversations', id));
        } catch (err) {
          console.warn('Failed to delete cloud conversation:', err);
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
        try {
          await setDoc(
            doc(db, 'users', activeUid, 'mentorConversations', id),
            { title: trimmed, updatedAt: new Date().toISOString() },
            { merge: true }
          );
        } catch (err) {
          console.warn('Failed to rename cloud conversation:', err);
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
      setStatusMessage('Generation stopped by student.');
    }
  }, []);

  const sendMessage = useCallback(
    async (text: string, context?: { levelId?: string; mode?: string }) => {
      const trimmed = text.trim();
      if (!trimmed || isGenerating) return;

      const convId = activeConversationId || createNewConversation(context?.levelId);
      const userMsgId = `msg-${Date.now()}`;
      const userMsg: NovaChatMessage = {
        id: userMsgId,
        conversationId: convId,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
        contextLevelId: context?.levelId || activeConversation?.levelId,
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsGenerating(true);
      setConnectionStatus('connecting');
      setStatusMessage('Connecting to Gemini 3.5...');

      if (activeUid) {
        void setDoc(
          doc(db, 'users', activeUid, 'mentorConversations', convId, 'messages', userMsgId),
          userMsg
        );
      }

      // Auto-update conversation title if it's the first user question
      if (messages.length <= 1) {
        const autoTitle = trimmed.length > 38 ? `${trimmed.slice(0, 36)}...` : trimmed;
        void renameConversation(convId, autoTitle);
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const memoryPrompt = learningMemory.enabled
          ? `[Student Learning Profile: Style=${learningMemory.preferredStyle}, Language=${learningMemory.programmingLanguage}, Career=${user.role}]`
          : '';

        const res = await fetch('/api/mentor', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            levelId: context?.levelId || activeConversation?.levelId || user.last || 'P1',
            action: context?.mode || 'custom_question',
            question: `${memoryPrompt}\n${trimmed}`,
            role: user.role,
          }),
        });

        const data = (await res.json()) as {
          configured?: boolean;
          model?: string;
          reply?: string;
          error?: string;
        };

        const replyText =
          data.reply || data.error || 'Here are the curriculum guidelines and saved hints for this topic.';

        const novaMsgId = `msg-nova-${Date.now()}`;
        const isSynthesized = data.model?.includes('synthesized');
        const novaMsg: NovaChatMessage = {
          id: novaMsgId,
          conversationId: convId,
          sender: 'nova',
          text: replyText,
          timestamp: new Date().toISOString(),
          model: data.model || 'gemini-3.5-flash-lite',
          contextLevelId: context?.levelId,
        };

        setMessages((prev) => [...prev, novaMsg]);
        setConnectionStatus(isSynthesized ? 'fallback' : 'live');
        setStatusMessage(
          isSynthesized ? 'NOVA Study Companion (Curriculum Advisor)' : 'NOVA Live (Gemini 3.5)'
        );

        if (activeUid) {
          void setDoc(
            doc(db, 'users', activeUid, 'mentorConversations', convId, 'messages', novaMsgId),
            novaMsg
          );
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
          text: 'I am currently operating in offline study assistance mode. You can continue reviewing the structured lesson notes and code examples in your quest pane.',
          timestamp: new Date().toISOString(),
          model: 'offline-study-assistant',
        };

        setMessages((prev) => [...prev, fallbackMsg]);
        setConnectionStatus('offline');
        setStatusMessage('Offline Study Assistance');
      } finally {
        setIsGenerating(false);
        abortControllerRef.current = null;
      }
    },
    [
      activeConversation?.levelId,
      activeConversationId,
      activeUid,
      createNewConversation,
      isGenerating,
      learningMemory,
      messages.length,
      renameConversation,
      user.last,
      user.role,
    ]
  );

  const retryLastMessage = useCallback(async () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === 'user');
    if (lastUserMsg) {
      await sendMessage(lastUserMsg.text, { levelId: lastUserMsg.contextLevelId });
    }
  }, [messages, sendMessage]);

  const toggleBookmarkMessage = useCallback(
    (messageId: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, isBookmarked: !m.isBookmarked } : m))
      );
    },
    []
  );

  const updateLearningMemory = useCallback(
    (updates: Partial<NovaLearningMemory>) => {
      setLearningMemory((prev) => {
        const nextStyle =
          updates.preferredStyle === 'simple' ||
          updates.preferredStyle === 'analogies' ||
          updates.preferredStyle === 'rigorous' ||
          updates.preferredStyle === 'socratic'
            ? updates.preferredStyle
            : prev.preferredStyle;
        const next: NovaLearningMemory = {
          preferredStyle: nextStyle,
          programmingLanguage: (updates.programmingLanguage ?? prev.programmingLanguage)
            .trim()
            .slice(0, 60),
          careerObjective: (updates.careerObjective ?? prev.careerObjective)
            .trim()
            .slice(0, 100),
          revisionTopics: (updates.revisionTopics ?? prev.revisionTopics)
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .map((t) => t.trim().slice(0, 80))
            .slice(0, 30),
          enabled: typeof updates.enabled === 'boolean' ? updates.enabled : prev.enabled,
          lastUpdated: new Date().toISOString(),
        };
        try {
          window.localStorage.setItem(GUEST_MEMORY_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        if (activeUid) {
          void setDoc(doc(db, 'users', activeUid, 'learningMemory', 'preferences'), next, {
            merge: true,
          });
        }
        return next;
      });
    },
    [activeUid]
  );

  const clearLearningMemory = useCallback(() => {
    const fresh: NovaLearningMemory = {
      ...DEFAULT_MEMORY,
      careerObjective: (user.role || 'Software Engineer').slice(0, 100),
      lastUpdated: new Date().toISOString(),
    };
    setLearningMemory(fresh);
    try {
      window.localStorage.removeItem(GUEST_MEMORY_KEY);
    } catch {
      // ignore
    }
    if (activeUid) {
      void setDoc(doc(db, 'users', activeUid, 'learningMemory', 'preferences'), fresh);
    }
  }, [activeUid, user.role]);

  return (
    <NovaContext.Provider
      value={{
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
        toggleBookmarkMessage,
        updateLearningMemory,
        clearLearningMemory,
      }}
    >
      {children}
    </NovaContext.Provider>
  );
}
