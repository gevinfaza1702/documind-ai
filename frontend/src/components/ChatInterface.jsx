/* ChatInterface — Main chat area with document picker, export, and empty state */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import { ThinkingIndicator, EmptyState } from './LoadingStates';
import { FILE_TYPE_ICONS } from '../utils/constants';
import { exportSession } from '../services/api';
import toast from 'react-hot-toast';

export default function ChatInterface({
  messages,
  isStreaming,
  onSendMessage,
  suggestions,
  activeSessionId,
  documents,
  t,
}) {
  const [input, setInput] = useState('');
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [showDocPicker, setShowDocPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    onSendMessage(text, selectedDocIds.length > 0 ? selectedDocIds : undefined);
  }, [input, isStreaming, onSendMessage, selectedDocIds]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const toggleDocSelection = useCallback((docId) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  }, []);

  const selectAllDocs = useCallback(() => {
    if (!documents) return;
    if (selectedDocIds.length === documents.length) {
      setSelectedDocIds([]);
    } else {
      setSelectedDocIds(documents.map((d) => d.document_id));
    }
  }, [documents, selectedDocIds]);

  const handleExport = useCallback(async () => {
    if (!activeSessionId) return;
    try {
      const mdText = await exportSession(activeSessionId);
      const blob = new Blob([mdText], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chat-export.md`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t?.success || 'Exported successfully');
    } catch {
      toast.error('Export failed');
    }
  }, [activeSessionId, t]);

  const isEmpty = messages.length === 0;
  const defaultSuggestions = t?.suggestions || [
    'Summarize the key points',
    'What are the main findings?',
    'Explain the methodology',
  ];

  // Get selected doc names for display
  const selectedDocNames = documents?.filter((d) => selectedDocIds.includes(d.document_id)) || [];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Document context bar — always visible when docs selected */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.04] bg-dark-900/50 flex-shrink-0">
        <button
          onClick={() => setShowDocPicker(!showDocPicker)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-2xs font-medium transition-all ${
            selectedDocIds.length > 0
              ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
              : 'bg-white/[0.03] text-zinc-500 hover:text-zinc-300 border border-white/[0.04]'
          }`}
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          {selectedDocIds.length > 0
            ? `${selectedDocIds.length} doc${selectedDocIds.length > 1 ? 's' : ''} selected`
            : (t?.selectDocs || 'Select documents')}
          <svg className={`w-3 h-3 transition-transform ${showDocPicker ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>

        {/* Show selected doc chips */}
        {selectedDocNames.length > 0 && !showDocPicker && (
          <div className="flex items-center gap-1.5 flex-wrap flex-1 min-w-0">
            {selectedDocNames.slice(0, 3).map((doc) => (
              <span
                key={doc.document_id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-2xs bg-indigo-500/10 text-indigo-300 border border-indigo-500/15"
              >
                {FILE_TYPE_ICONS?.[doc.filename?.split('.').pop()?.toLowerCase()] || '📄'}
                <span className="truncate max-w-[120px]">{doc.filename}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleDocSelection(doc.document_id); }}
                  className="text-indigo-400/60 hover:text-indigo-300 ml-0.5"
                >
                  ×
                </button>
              </span>
            ))}
            {selectedDocNames.length > 3 && (
              <span className="text-2xs text-zinc-500">+{selectedDocNames.length - 3} more</span>
            )}
          </div>
        )}

        {/* Export button */}
        {activeSessionId && messages.length > 0 && (
          <button
            onClick={handleExport}
            className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-2xs font-medium bg-white/[0.03] text-zinc-500 hover:text-zinc-300 border border-white/[0.04] transition-all flex-shrink-0"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {t?.export || 'Export'}
          </button>
        )}
      </div>

      {/* Document picker dropdown */}
      {showDocPicker && (
        <div className="px-4 py-3 border-b border-white/[0.04] bg-dark-900/80 flex-shrink-0">
          {documents?.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-2">
                <p className="text-2xs text-zinc-400 font-medium">
                  {t?.chooseDocuments || 'Choose documents for this chat:'}
                </p>
                <button
                  onClick={selectAllDocs}
                  className="text-2xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  {selectedDocIds.length === documents.length ? (t?.deselectAll || 'Deselect all') : (t?.selectAll || 'Select all')}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {documents.map((doc) => {
                  const ext = doc.filename?.split('.').pop()?.toLowerCase() || 'txt';
                  const icon = FILE_TYPE_ICONS?.[ext] || '📄';
                  const isSelected = selectedDocIds.includes(doc.document_id);

                  return (
                    <button
                      key={doc.document_id}
                      onClick={() => toggleDocSelection(doc.document_id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs transition-all ${
                        isSelected
                          ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow-sm shadow-indigo-500/10'
                          : 'bg-white/[0.03] text-zinc-400 hover:text-zinc-200 border border-white/[0.04] hover:border-white/[0.08]'
                      }`}
                    >
                      <span className="text-sm">{icon}</span>
                      <span className="truncate max-w-[150px]">{doc.filename}</span>
                      {isSelected && (
                        <svg className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-2xs text-zinc-500 text-center py-2">
              {t?.noDocuments || 'No documents uploaded yet. Upload files from the sidebar.'}
            </p>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 pt-6 pb-52 flex flex-col gap-6">
        {isEmpty ? (
          <EmptyState
            icon="/documind-ai.png"
            title={t?.emptyTitle || 'What would you like to know?'}
            subtitle={t?.emptySubtitle || 'Upload documents and ask questions to get AI-powered answers with source citations.'}
          >
            {documents?.length > 0 && selectedDocIds.length === 0 && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-2xs max-w-md">
                💡 {t?.selectDocsHint || 'Select documents above to focus your chat on specific files'}
              </div>
            )}
            <div className="flex flex-wrap gap-2 justify-center">
              {defaultSuggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(s);
                    textareaRef.current?.focus();
                  }}
                  className="px-3 py-1.5 rounded-full text-2xs bg-white/[0.04] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.08] border border-white/[0.06] transition-all"
                >
                  {s}
                </button>
              ))}
            </div>
          </EmptyState>
        ) : (
          <>
            {messages.map((msg, i) => (
              <MessageBubble key={msg.message_id || i} message={msg} />
            ))}
            {isStreaming && <ThinkingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input bar */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 bg-dark-950/80 backdrop-blur-xl border-t border-white/5 pt-4">
        <div className="max-w-[900px] mx-auto">
          {/* Suggestion chips */}
          {suggestions?.length > 0 && !isStreaming && (
            <div className="flex flex-wrap gap-2 mb-3 justify-center">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(s);
                    textareaRef.current?.focus();
                  }}
                  className="px-3 py-1.5 rounded-full text-2xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-glass flex items-end gap-3 px-4 py-3">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t?.askPlaceholder || 'Ask a question about your documents...'}
              rows={1}
              disabled={isStreaming}
              className="flex-1 bg-transparent text-sm text-zinc-200 placeholder:text-zinc-500 resize-none outline-none max-h-40 leading-relaxed"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
              className="flex-shrink-0 w-8 h-8 rounded-full bg-zinc-100 text-zinc-900 flex items-center justify-center disabled:opacity-30 disabled:bg-zinc-800 disabled:text-zinc-500 transition-colors"
            >
              <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
