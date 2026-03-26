/* SettingsModal — Settings with i18n support */

import React, { useState } from 'react';

export default function SettingsModal({ settings, onSave, onClose, t }) {
  const [apiKey, setApiKey] = useState(settings?.apiKey || '');
  const [topK, setTopK] = useState(settings?.topK || 5);

  const handleSave = () => {
    onSave({ ...settings, apiKey, topK });
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md glass-card rounded-2xl overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <h2 className="text-base font-semibold text-zinc-200">
            {t?.settingsTitle || 'Settings'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          {/* API Key */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              {t?.apiKeyLabel || 'API Key'}
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={t?.apiKeyPlaceholder || 'Enter your API key'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-indigo-500/40 focus:ring-2 focus:ring-indigo-500/10 transition-all"
            />
            <p className="mt-1 text-2xs text-zinc-600">
              SumoPod API key for LLM access
            </p>
          </div>

          {/* Top K */}
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              {t?.topKLabel || 'Number of sources'}
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={1}
                max={15}
                value={topK}
                onChange={(e) => setTopK(parseInt(e.target.value))}
                className="flex-1 accent-indigo-500"
              />
              <span className="w-8 text-center text-sm font-semibold text-zinc-300">{topK}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/[0.06]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all"
          >
            {t?.cancel || 'Cancel'}
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/20 transition-all duration-200"
          >
            {t?.save || 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
