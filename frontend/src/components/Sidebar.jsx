/* Sidebar — Navigation, documents, history, analytics, and branding */

import React, { useState } from 'react';
import UploadPanel from './UploadPanel';
import AnalyticsMini from './AnalyticsMini';
import { formatRelativeTime } from '../utils/formatters';

export default function Sidebar({
  documents,
  isLoadingDocs,
  isUploading,
  uploadProgress,
  onUpload,
  onDeleteDoc,
  onManageDocs,
  sessions,
  activeSessionId,
  onLoadSession,
  onNewChat,
  onDeleteSession,
  isOpen,
  t,
}) {
  const [activeTab, setActiveTab] = useState('documents');

  return (
    <aside
      className={`w-80 h-screen bg-dark-850 border-r border-white/[0.06] flex flex-col transition-all duration-300 z-[100] flex-shrink-0
        max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:shadow-2xl
        ${isOpen ? 'translate-x-0 ml-0' : '-translate-x-full -ml-80 max-md:ml-0'}
      `}
    >
      {/* Brand header */}
      <div className="px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
        <div className="flex items-center gap-3">
          <img 
            src="/documind-ai.png" 
            alt="DocuMind AI Logo" 
            className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(99,102,241,0.3)] transition-transform hover:scale-105"
          />
          <div>
            <h1 className="text-sm font-bold text-zinc-100 tracking-tight">DocuMind AI</h1>
            <p className="text-2xs text-zinc-500">v2.0 • Hybrid RAG</p>
          </div>
        </div>
      </div>

      {/* New Chat button */}
      <div className="px-4 pt-4 pb-2 flex-shrink-0">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-100 text-zinc-900 hover:bg-white text-sm font-semibold transition-all duration-200 shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          {t?.newChat || 'New Chat'}
        </button>
      </div>

      {/* Tabs */}
      <div className="px-4 pt-1 pb-2 flex gap-1 flex-shrink-0">
        <button
          onClick={() => setActiveTab('documents')}
          className={`flex-1 text-2xs font-medium py-1.5 rounded-lg transition-all ${
            activeTab === 'documents'
              ? 'bg-white/[0.06] text-zinc-200'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {t?.documents || 'Documents'}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 text-2xs font-medium py-1.5 rounded-lg transition-all ${
            activeTab === 'history'
              ? 'bg-white/[0.06] text-zinc-200'
              : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          {t?.history || 'History'}
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 pb-2">
        {activeTab === 'documents' && (
          <>
            {/* Upload panel */}
            <UploadPanel
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              onUpload={onUpload}
              t={t}
            />

            {/* Manage Documents button */}
            {documents?.length > 0 && (
              <button
                onClick={onManageDocs}
                className="w-full mt-3 flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-base">📁</span>
                  <div className="text-left">
                    <p className="text-xs text-zinc-300 font-medium">
                      {t?.manageDocuments || 'Manage Documents'}
                    </p>
                    <p className="text-2xs text-zinc-500">
                      {documents.length} {documents.length === 1 ? 'file' : 'files'} uploaded
                    </p>
                  </div>
                </div>
                <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            )}

            {/* Empty state */}
            {!documents?.length && !isLoadingDocs && (
              <p className="text-center text-2xs text-zinc-600 py-6">
                {t?.noDocuments || 'No documents uploaded yet'}
              </p>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <div className="space-y-1">
            {sessions?.length > 0 ? (
              sessions.map((session) => (
                  <div
                    key={session.session_id}
                    className={`group flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                      activeSessionId === session.session_id
                        ? 'bg-zinc-800 border border-zinc-700/50 shadow-sm shadow-black/20'
                        : 'hover:bg-white/[0.04] border border-transparent'
                    }`}
                    onClick={() => onLoadSession(session.session_id)}
                  >
                  <svg className="w-4 h-4 text-zinc-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-zinc-300 truncate">{session.title}</p>
                    <p className="text-2xs text-zinc-600">
                      {session.message_count} msgs • {formatRelativeTime(session.updated_at)}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.session_id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center text-2xs text-zinc-600 py-6">
                {t?.noHistory || 'No chat history'}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Analytics widget */}
      <AnalyticsMini t={t} />
    </aside>
  );
}
