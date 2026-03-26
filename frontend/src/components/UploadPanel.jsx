/* UploadPanel — Drag-and-drop file upload with progress and i18n */

import React, { useState, useCallback, useRef } from 'react';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from '../utils/constants';
import toast from 'react-hot-toast';

export default function UploadPanel({ isUploading, uploadProgress, onUpload, t }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const validateFile = useCallback((file) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error(`Unsupported file type: .${ext}`);
      return false;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(`File too large (max ${MAX_FILE_SIZE_MB}MB)`);
      return false;
    }
    return true;
  }, []);

  const handleFiles = useCallback((files) => {
    for (const file of files) {
      if (validateFile(file)) {
        onUpload(file);
        toast.success(`Uploading ${file.name}...`);
      }
    }
  }, [validateFile, onUpload]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  }, [handleFiles]);

  return (
    <div
      className={`relative rounded-xl border-2 border-dashed transition-all duration-200 ${
        isDragging
          ? 'border-indigo-500/50 bg-indigo-500/5 scale-[1.01]'
          : 'border-white/[0.06] hover:border-white/[0.12] bg-white/[0.01]'
      } ${isUploading ? 'pointer-events-none opacity-60' : 'cursor-pointer'}`}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !isUploading && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',')}
        onChange={(e) => e.target.files?.length && handleFiles(Array.from(e.target.files))}
        className="hidden"
      />

      <div className="flex flex-col items-center gap-2 py-5 px-3">
        <div className={`w-10 h-10 rounded-xl ${isDragging ? 'bg-indigo-500/15' : 'bg-white/[0.04]'} flex items-center justify-center transition-colors`}>
          <svg className={`w-5 h-5 ${isDragging ? 'text-indigo-400' : 'text-zinc-500'} transition-colors`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z" />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-xs text-zinc-400">{t?.uploadHint || 'Drag & drop files or click to browse'}</p>
          <p className="text-2xs text-zinc-600 mt-0.5">
            {t?.uploadFormats || 'PDF, DOCX, TXT, PPTX, MD, HTML'} • max {MAX_FILE_SIZE_MB}MB
          </p>
        </div>
      </div>

      {/* Progress bar */}
      {isUploading && (
        <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl overflow-hidden bg-white/[0.04]">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300 ease-out"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}
