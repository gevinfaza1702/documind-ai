/* DocumentManager — Modal to view and manage uploaded documents */

import React from 'react';
import { FILE_TYPE_ICONS } from '../utils/constants';
import { formatFileSize } from '../utils/formatters';

const TYPE_COLORS = {
  pdf: 'text-rose-400 bg-zinc-800/50 border-zinc-700/50',
  docx: 'text-blue-400 bg-zinc-800/50 border-zinc-700/50',
  txt: 'text-zinc-400 bg-zinc-800/50 border-zinc-700/50',
  pptx: 'text-orange-400 bg-zinc-800/50 border-zinc-700/50',
  md: 'text-emerald-400 bg-zinc-800/50 border-zinc-700/50',
  html: 'text-cyan-400 bg-zinc-800/50 border-zinc-700/50',
  htm: 'text-cyan-400 bg-zinc-800/50 border-zinc-700/50',
};

export default function DocumentManager({ documents, isOpen, onClose, onDelete, onPreview, t }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg glass-card rounded-2xl overflow-hidden animate-scale-in max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06] flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-lg">📁</span>
            <h2 className="text-base font-semibold text-zinc-200">
              {t?.manageDocuments || 'Manage Documents'}
            </h2>
            <span className="text-2xs bg-white/[0.06] text-zinc-400 px-2 py-0.5 rounded-full">
              {documents?.length || 0}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] transition-all"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Document list */}
        <div className="flex-1 overflow-y-auto px-4 py-3">
          {documents?.length > 0 ? (
            <div className="space-y-2">
              {documents.map((doc) => {
                const ext = doc.filename?.split('.').pop()?.toLowerCase() || 'txt';
                const colors = TYPE_COLORS[ext] || TYPE_COLORS.txt;
                const icon = FILE_TYPE_ICONS?.[ext] || '📄';

                return (
                  <div
                    key={doc.document_id}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-all"
                  >
                    {/* Icon */}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg border flex-shrink-0 ${colors}`}>
                      {icon}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate font-medium">{doc.filename}</p>
                      <p className="text-2xs text-zinc-500 mt-0.5">
                        {doc.total_chunks || 0} chunks • {formatFileSize(doc.file_size_bytes)}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {/* Preview */}
                      <button
                        onClick={() => onPreview?.(doc)}
                        className="p-2 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
                        title={t?.preview || 'Preview'}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => onDelete?.(doc.document_id)}
                        className="p-2 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                        title={t?.delete || 'Delete'}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-2xl mb-3">
                📭
              </div>
              <p className="text-sm text-zinc-400">{t?.noDocuments || 'No documents uploaded yet'}</p>
              <p className="text-2xs text-zinc-600 mt-1">Upload files from the sidebar to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
