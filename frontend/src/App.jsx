/* App — Root component wiring all hooks and features */

import React, { useState, useCallback, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';

import Layout from './components/Layout';
import ChatInterface from './components/ChatInterface';
import SettingsModal from './components/SettingsModal';
import DocumentPreview from './components/DocumentPreview';
import DocumentManager from './components/DocumentManager';

import { useChat } from './hooks/useChat';
import { useDocuments } from './hooks/useDocuments';
import { useSettings } from './hooks/useSettings';
import useTheme from './hooks/useTheme';
import useLanguage from './hooks/useLanguage';

export default function App() {
  const { settings, updateSettings } = useSettings();
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const {
    documents,
    isLoading: isLoadingDocs,
    isUploading,
    uploadProgress,
    upload,
    remove: removeDoc,
    refresh: refreshDocuments,
  } = useDocuments();

  const {
    messages,
    isStreaming,
    activeSessionId,
    sessions,
    sendMessage,
    fetchSessions,
    loadSession,
    startNewChat,
    removeSession,
  } = useChat();

  const [showSettings, setShowSettings] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [showDocManager, setShowDocManager] = useState(false);

  // Fetch sessions on mount so history shows immediately
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Get suggestions from last assistant message
  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');
  const suggestions = lastAssistantMsg?.suggestions || [];

  // Upload with toast feedback
  const handleUpload = useCallback(async (file) => {
    try {
      await upload(file, settings.apiKey);
      toast.success(`${file.name} uploaded!`);
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    }
  }, [upload, settings.apiKey]);

  // Delete document with toast
  const handleDeleteDoc = useCallback(async (docId) => {
    try {
      await removeDoc(docId);
      toast.success(t?.success || 'Document deleted');
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  }, [removeDoc, t]);

  // Delete session with toast
  const handleDeleteSession = useCallback(async (sessionId) => {
    try {
      await removeSession(sessionId);
      toast.success('Session deleted');
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  }, [removeSession]);

  // Send message handler
  const handleSendMessage = useCallback((text, docIds) => {
    sendMessage(text, { documentIds: docIds, apiKey: settings.apiKey });
  }, [sendMessage, settings.apiKey]);

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: theme === 'dark' ? '#1c1c24' : '#ffffff',
            color: theme === 'dark' ? '#e4e4e7' : '#18181b',
            border: `1px solid ${theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'}`,
            fontSize: '0.82rem',
            borderRadius: '0.75rem',
          },
        }}
      />

      <Layout
        documents={documents}
        isLoadingDocs={isLoadingDocs}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
        onUpload={handleUpload}
        onDeleteDoc={handleDeleteDoc}
        onManageDocs={() => setShowDocManager(true)}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onLoadSession={loadSession}
        onNewChat={startNewChat}
        onDeleteSession={handleDeleteSession}
        onOpenSettings={() => setShowSettings(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        language={language}
        onToggleLanguage={toggleLanguage}
        t={t}
      >
        <ChatInterface
          messages={messages}
          isStreaming={isStreaming}
          onSendMessage={handleSendMessage}
          suggestions={suggestions}
          activeSessionId={activeSessionId}
          documents={documents}
          t={t}
        />
      </Layout>

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={(s) => { updateSettings(s); setShowSettings(false); toast.success(t?.success || 'Settings saved'); }}
          onClose={() => setShowSettings(false)}
          t={t}
        />
      )}

      {/* Document manager modal */}
      <DocumentManager
        documents={documents}
        isOpen={showDocManager}
        onClose={() => setShowDocManager(false)}
        onDelete={handleDeleteDoc}
        onPreview={(doc) => { setShowDocManager(false); setPreviewDoc(doc); }}
        t={t}
      />

      {/* Document preview modal */}
      <DocumentPreview
        document={previewDoc}
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
      />
    </>
  );
}
