/* API client for DocuMind AI backend */

import { API_BASE_URL } from '../utils/constants';

/**
 * Make an API request with error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = { ...options.headers };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.detail || `Request failed: ${response.status}`;
    throw new Error(message);
  }

  return response.json();
}

/* ─── Document APIs ──────────────────────────────────────────────── */

export async function uploadDocument(file, apiKey = null) {
  const formData = new FormData();
  formData.append('file', file);

  const headers = {};
  if (apiKey) headers['X-API-Key'] = apiKey;

  return request('/documents/upload', {
    method: 'POST',
    body: formData,
    headers,
  });
}

export async function listDocuments() {
  return request('/documents');
}

export async function deleteDocument(docId) {
  return request(`/documents/${docId}`, { method: 'DELETE' });
}

/* ─── Chat APIs ──────────────────────────────────────────────────── */

export async function sendChatMessage({ question, sessionId, documentIds, topK = 5, apiKey = null }, onEvent) {
  const url = `${API_BASE_URL}/chat`;
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers['X-API-Key'] = apiKey;

  const body = JSON.stringify({
    question,
    session_id: sessionId,
    document_ids: documentIds,
    top_k: topK,
  });

  const response = await fetch(url, { method: 'POST', headers, body });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `Chat request failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        try {
          const event = JSON.parse(trimmed.slice(6));
          onEvent(event);
        } catch {
          /* skip malformed events */
        }
      }
    }
  }

  if (buffer.trim().startsWith('data: ')) {
    try {
      const event = JSON.parse(buffer.trim().slice(6));
      onEvent(event);
    } catch {
      /* skip */
    }
  }
}

/* ─── Session APIs ───────────────────────────────────────────────── */

export async function listSessions() {
  return request('/chat/sessions');
}

export async function getSession(sessionId) {
  return request(`/chat/sessions/${sessionId}`);
}

export async function deleteSession(sessionId) {
  return request(`/chat/sessions/${sessionId}`, { method: 'DELETE' });
}

/**
 * Export a session as Markdown.
 * Returns the raw markdown text.
 */
export async function exportSession(sessionId) {
  const url = `${API_BASE_URL}/chat/sessions/${sessionId}/export?format=markdown`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to export session');
  return response.text();
}

/* ─── Analytics APIs ─────────────────────────────────────────────── */

/**
 * Get system analytics.
 */
export async function getAnalytics() {
  return request('/analytics');
}

/* ─── Health ─────────────────────────────────────────────────────── */

export async function checkHealth() {
  return request('/health');
}
