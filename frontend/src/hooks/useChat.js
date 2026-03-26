/* Chat hook — manages chat state, messages, SSE streaming, and sessions */

import { useState, useCallback, useRef, useEffect } from 'react';
import { sendChatMessage, listSessions, getSession, deleteSession } from '../services/api';

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [thinkingPhase, setThinkingPhase] = useState(null);
  const [error, setError] = useState(null);
  const streamingContentRef = useRef('');
  const sessionIdRef = useRef(null);

  // Keep ref in sync with state
  const setSession = useCallback((id) => {
    sessionIdRef.current = id;
    setActiveSessionId(id);
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      const response = await listSessions();
      setSessions(response.sessions || []);
    } catch (err) {
      // Silent fail for session list
    }
  }, []);

  // Fetch initial sessions
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const loadSession = useCallback(async (sessionId) => {
    try {
      const session = await getSession(sessionId);
      setSession(sessionId);
      setMessages(
        (session.messages || []).map((msg) => ({
          id: msg.message_id,
          role: msg.role,
          content: msg.content,
          sources: msg.sources || [],
          suggestions: msg.suggestions || [],
          timestamp: msg.timestamp,
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  }, [setSession]);

  const startNewChat = useCallback(() => {
    setSession(null);
    setMessages([]);
    setError(null);
    setThinkingPhase(null);
  }, [setSession]);

  const sendMessage = useCallback(
    async (question, { documentIds = null, topK = 5, apiKey = null } = {}) => {
      if (!question.trim() || isStreaming) return;

      setError(null);
      setIsStreaming(true);
      streamingContentRef.current = '';

      // Add user message
      const userMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: question,
        sources: [],
        suggestions: [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);

      // Add placeholder for assistant
      const assistantId = `assistant-${Date.now()}`;
      const assistantMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        sources: [],
        suggestions: [],
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      try {
        await sendChatMessage(
          {
            question,
            sessionId: sessionIdRef.current,
            documentIds,
            topK,
            apiKey,
          },
          (event) => {
            switch (event.type) {
              case 'status':
                setThinkingPhase(event.message);
                break;

              case 'sources':
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, sources: event.sources || [] }
                      : msg
                  )
                );
                break;

              case 'token':
                streamingContentRef.current += event.content;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, content: streamingContentRef.current }
                      : msg
                  )
                );
                setThinkingPhase(null);
                break;

              case 'done':
                // Capture session_id from backend (key fix for session persistence)
                if (event.session_id) {
                  setSession(event.session_id);
                }
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, suggestions: event.suggestions || [] }
                      : msg
                  )
                );
                break;

              case 'error':
                setError(event.message);
                break;
            }
          }
        );
      } catch (err) {
        setError(err.message);
        // Remove empty assistant message on error
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== assistantId || msg.content)
        );
      } finally {
        setIsStreaming(false);
        setThinkingPhase(null);
        fetchSessions();
        window.dispatchEvent(new Event('documind-stats-update'));
      }
    },
    [isStreaming, fetchSessions, setSession]
  );

  const removeSession = useCallback(
    async (sessionId) => {
      try {
        await deleteSession(sessionId);
        setSessions((prev) => prev.filter((s) => s.session_id !== sessionId));
        window.dispatchEvent(new Event('documind-stats-update'));
        if (sessionIdRef.current === sessionId) {
          startNewChat();
        }
      } catch (err) {
        setError(err.message);
      }
    },
    [startNewChat]
  );

  const askSuggestion = useCallback(
    (suggestion, options) => {
      sendMessage(suggestion, options);
    },
    [sendMessage]
  );

  return {
    messages,
    sessions,
    activeSessionId,
    isStreaming,
    thinkingPhase,
    error,
    sendMessage,
    fetchSessions,
    loadSession,
    startNewChat,
    removeSession,
    askSuggestion,
  };
}

export default useChat;
