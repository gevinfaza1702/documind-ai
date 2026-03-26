/* useLanguage — Internationalization (ID/EN) toggle with localStorage */

import { useState, useCallback } from 'react';

const translations = {
  en: {
    // Sidebar
    newChat: 'New Chat',
    documents: 'Documents',
    noDocuments: 'No documents uploaded yet',
    history: 'History',
    noHistory: 'No chat history',
    uploadTitle: 'Upload Documents',
    uploadHint: 'Drag & drop files or click to browse',
    uploadFormats: 'PDF, DOCX, TXT, PPTX, MD, HTML',

    // Chat
    askPlaceholder: 'Ask a question about your documents...',
    emptyTitle: 'What would you like to know?',
    emptySubtitle: 'Upload documents and ask questions to get AI-powered answers with source citations.',
    suggestions: ['Summarize the key points', 'What are the main findings?', 'Explain the methodology'],

    // Settings
    settingsTitle: 'Settings',
    apiKeyLabel: 'API Key',
    apiKeyPlaceholder: 'Enter your API key',
    topKLabel: 'Number of sources',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    save: 'Save',
    cancel: 'Cancel',

    // Analytics
    analytics: 'Analytics',
    totalDocuments: 'Documents',
    totalChunks: 'Chunks',
    totalSessions: 'Sessions',
    totalMessages: 'Messages',
    storageUsed: 'Storage',

    // Common
    delete: 'Delete',
    export: 'Export',
    online: 'Online',
    processing: 'Processing...',
    error: 'Error',
    success: 'Success',
    uploading: 'Uploading...',
    selectDocs: 'Filter documents',
    allDocuments: 'All documents',
  },
  id: {
    newChat: 'Chat Baru',
    documents: 'Dokumen',
    noDocuments: 'Belum ada dokumen yang diunggah',
    history: 'Riwayat',
    noHistory: 'Belum ada riwayat chat',
    uploadTitle: 'Unggah Dokumen',
    uploadHint: 'Seret & lepas file atau klik untuk memilih',
    uploadFormats: 'PDF, DOCX, TXT, PPTX, MD, HTML',

    askPlaceholder: 'Tanyakan tentang dokumen Anda...',
    emptyTitle: 'Apa yang ingin Anda ketahui?',
    emptySubtitle: 'Unggah dokumen dan ajukan pertanyaan untuk mendapatkan jawaban AI dengan kutipan sumber.',
    suggestions: ['Rangkum poin-poin utama', 'Apa temuan utamanya?', 'Jelaskan metodologinya'],

    settingsTitle: 'Pengaturan',
    apiKeyLabel: 'Kunci API',
    apiKeyPlaceholder: 'Masukkan kunci API Anda',
    topKLabel: 'Jumlah sumber',
    languageLabel: 'Bahasa',
    themeLabel: 'Tema',
    save: 'Simpan',
    cancel: 'Batal',

    analytics: 'Analitik',
    totalDocuments: 'Dokumen',
    totalChunks: 'Potongan',
    totalSessions: 'Sesi',
    totalMessages: 'Pesan',
    storageUsed: 'Penyimpanan',

    delete: 'Hapus',
    export: 'Ekspor',
    online: 'Online',
    processing: 'Memproses...',
    error: 'Kesalahan',
    success: 'Berhasil',
    uploading: 'Mengunggah...',
    selectDocs: 'Filter dokumen',
    allDocuments: 'Semua dokumen',
  },
};

export default function useLanguage() {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem('documind_lang') || 'en';
    } catch {
      return 'en';
    }
  });

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('documind_lang', lang);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => {
      const next = prev === 'en' ? 'id' : 'en';
      try { localStorage.setItem('documind_lang', next); } catch {}
      return next;
    });
  }, []);

  const t = translations[language] || translations.en;

  return { language, setLanguage, toggleLanguage, t };
}
