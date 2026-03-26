/* Layout — App shell with sidebar, header, theme toggle, language toggle */

import React, { useState } from 'react';
import Sidebar from './Sidebar';

export default function Layout({
  children,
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
  onOpenSettings,
  theme,
  onToggleTheme,
  language,
  onToggleLanguage,
  t,
}) {
  // Initially open on desktop, closed on mobile
  const [sidebarOpen, setSidebarOpen] = useState(
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );

  return (
    <div className="flex h-screen w-full relative overflow-hidden">
      <Sidebar
        documents={documents}
        isLoadingDocs={isLoadingDocs}
        isUploading={isUploading}
        uploadProgress={uploadProgress}
        onUpload={onUpload}
        onDeleteDoc={onDeleteDoc}
        onManageDocs={onManageDocs}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onLoadSession={(id) => { 
          onLoadSession(id); 
          if (window.innerWidth <= 768) setSidebarOpen(false); 
        }}
        onNewChat={() => { 
          onNewChat(); 
          if (window.innerWidth <= 768) setSidebarOpen(false); 
        }}
        onDeleteSession={onDeleteSession}
        isOpen={sidebarOpen}
        t={t}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Header */}
        <header className="h-[60px] px-5 flex items-center justify-between border-b border-white/[0.06] bg-dark-900/90 backdrop-blur-xl z-30 flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle */}
            <button
              className="flex p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all duration-150"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
            <h1 className="text-sm font-semibold text-zinc-300 hidden max-md:block">DocuMind AI</h1>
          </div>

          <div className="flex items-center gap-1">
            {/* Language toggle */}
            <button
              onClick={onToggleLanguage}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-2xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all"
              title="Toggle language"
            >
              🌐 {language === 'en' ? 'EN' : 'ID'}
            </button>

            {/* Theme toggle */}
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all"
              title={theme === 'dark' ? 'Switch to light' : 'Switch to dark'}
            >
              {theme === 'dark' ? (
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                </svg>
              ) : (
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              )}
            </button>

            {/* Settings */}
            <button
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all duration-150"
              onClick={onOpenSettings}
              aria-label="Open settings"
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </header>

        {children}
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="hidden max-md:block fixed inset-0 bg-black/60 backdrop-blur-sm z-[90]"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
