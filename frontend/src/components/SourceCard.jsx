/* SourceCard — Expandable source citation with glass morphism */

import React, { useState } from 'react';
import { truncateText } from '../utils/formatters';

export default function SourceCard({ source, index }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const scorePercent = Math.round(source.score * 100);
  const scoreColor = scorePercent >= 80
    ? 'text-emerald-400 bg-emerald-400/10'
    : scorePercent >= 60
    ? 'text-amber-400 bg-amber-400/10'
    : 'text-zinc-400 bg-zinc-400/10';

  return (
    <div
      className="group glass-card-sm overflow-hidden cursor-pointer transition-all duration-200 hover:border-white/[0.1] hover:bg-dark-750/80"
      onClick={() => setIsExpanded(!isExpanded)}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      aria-label={`Source ${index + 1} from ${source.document_name}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsExpanded(!isExpanded);
        }
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2.5 bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-indigo-500/15 flex items-center justify-center">
            <span className="text-2xs text-indigo-400 font-semibold">{index + 1}</span>
          </div>
          <span className="text-xs font-medium text-zinc-300">{source.document_name}</span>
          <span className="text-2xs text-zinc-600 font-mono">p.{source.page}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-2xs font-mono font-medium px-2 py-0.5 rounded-full ${scoreColor}`}>
            {scorePercent}%
          </span>
          <svg
            className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Body */}
      <div className={`overflow-hidden transition-all duration-300 ease-out ${isExpanded ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-3.5 py-3 text-sm text-zinc-400 leading-relaxed border-t border-white/[0.04]">
          {source.text}
        </div>
      </div>

      {/* Preview when collapsed */}
      {!isExpanded && (
        <div className="px-3.5 py-2 text-xs text-zinc-500 truncate">
          {truncateText(source.text, 100)}
        </div>
      )}
    </div>
  );
}
