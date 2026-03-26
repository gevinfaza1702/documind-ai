/* LoadingStates — Skeleton loaders and animated thinking indicator */

import React from 'react';

export function MessageSkeleton() {
  return (
    <div className="flex items-start gap-3 max-w-[720px] opacity-50 animate-fade-in">
      <div className="skeleton w-9 h-9 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2.5 pt-1">
        <div className="skeleton h-4 w-4/5" />
        <div className="skeleton h-4 w-3/5" />
        <div className="skeleton h-4 w-2/5" />
      </div>
    </div>
  );
}

export function ThinkingIndicator({ phase }) {
  return (
    <div className="flex items-center gap-3.5 max-w-[720px] animate-message-in">
      <div className="w-9 h-9 rounded-xl bg-dark-700 border border-white/[0.06] flex items-center justify-center text-sm flex-shrink-0">
        🤖
      </div>
      <div className="glass-card-sm px-5 py-3 flex items-center gap-3.5">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce-dot" />
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce-dot" style={{ animationDelay: '0.16s' }} />
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce-dot" style={{ animationDelay: '0.32s' }} />
        </div>
        <span className="text-sm text-zinc-400">{phase || 'Thinking...'}</span>
      </div>
    </div>
  );
}

export function DocumentSkeleton() {
  return (
    <div className="flex items-center gap-3 px-3 py-3 opacity-50">
      <div className="skeleton w-10 h-10 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3.5 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, subtitle, children }) {
  const isImageIcon = typeof icon === 'string' && (icon.startsWith('/') || icon.includes('.'));

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-8 animate-fade-in">
      <div className="w-28 h-28 mb-6 flex items-center justify-center drop-shadow-[0_0_20px_rgba(99,102,241,0.15)]">
        {isImageIcon ? (
          <img src={icon} alt="Icon" className="w-full h-full object-contain" />
        ) : (
          <div className="w-full h-full rounded-3xl bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-5xl">
            {icon}
          </div>
        )}
      </div>
      <h2 className="text-2xl font-bold text-zinc-100 tracking-tight mb-2">{title}</h2>
      <p className="text-zinc-500 text-sm max-w-md leading-relaxed">{subtitle}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
