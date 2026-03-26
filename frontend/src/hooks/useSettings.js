/* Settings hook — manages API key and model configuration via localStorage */

import { useState, useCallback } from 'react';

const STORAGE_KEY = 'documind_settings';

const DEFAULT_SETTINGS = {
  apiKey: '',
  model: 'gemini-2.0-flash',
  topK: 5,
};

function loadSettings() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch {
    // Ignore parse errors
  }
  return { ...DEFAULT_SETTINGS };
}

export function useSettings() {
  const [settings, setSettings] = useState(loadSettings);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const updateSettings = useCallback((updates) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const openModal = useCallback(() => setIsModalOpen(true), []);
  const closeModal = useCallback(() => setIsModalOpen(false), []);

  return {
    settings,
    updateSettings,
    isModalOpen,
    openModal,
    closeModal,
  };
}

export default useSettings;
