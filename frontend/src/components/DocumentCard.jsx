/* DocumentCard — Document list item with preview, type badge, and delete */

import React from 'react';
import { FILE_TYPE_ICONS } from '../utils/constants';
import { formatFileSize, formatRelativeTime } from '../utils/formatters';

const TYPE_COLORS = {
  pdf: 'text-rose-400 bg-zinc-800/50 border-zinc-700/50',
  docx: 'text-blue-400 bg-zinc-800/50 border-zinc-700/50',
  txt: 'text-zinc-400 bg-zinc-800/50 border-zinc-700/50',
  pptx: 'text-orange-400 bg-zinc-800/50 border-zinc-700/50',
  md: 'text-emerald-400 bg-zinc-800/50 border-zinc-700/50',
  html: 'text-cyan-400 bg-zinc-800/50 border-zinc-700/50',
  htm: 'text-cyan-400 bg-zinc-800/50 border-zinc-700/50',
};

export default function DocumentCard({ document, onDelete, onPreview }) {
  const ext = document.filename?.split('.').pop()?.toLowerCase() || 'txt';
  const colors = TYPE_COLORS[ext] || TYPE_COLORS.txt;
  const icon = FILE_TYPE_ICONS[ext] || '📄';

  return (
    <div className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.03] transition-all duration-150 cursor-pointer"
      onClick={() => onPreview?.()}
    >
      {/* Type icon */}
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm border flex-shrink-0 ${colors}`}>
        {icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-zinc-300 truncate font-medium">{document.filename}</p>
        <p className="text-2xs text-zinc-600">
          {document.total_chunks} chunks • {formatFileSize(document.file_size_bytes)}
        </p>
      </div>

      {/* Actions — always visible */}
      <div className="flex items-center gap-0.5 flex-shrink-0">
        {/* Preview */}
        <button
          onClick={(e) => { e.stopPropagation(); onPreview?.(); }}
          className="p-1.5 rounded-md text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
          title="Preview"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>

        {/* Delete */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
          className="p-1.5 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
          title="Delete"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
          </svg>
        </button>
      </div>
    </div>
  );
}
