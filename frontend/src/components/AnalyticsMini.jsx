/* AnalyticsMini — Compact analytics widget for sidebar */

import React, { useState, useEffect } from 'react';
import { getAnalytics } from '../services/api';

export default function AnalyticsMini({ t }) {
  const [stats, setStats] = useState(null);

  const fetchStats = () => {
    getAnalytics().then(setStats).catch(() => {});
  };

  useEffect(() => {
    fetchStats();
    
    // Listen for custom trigger to update stats only when actions occur
    const handleUpdate = () => fetchStats();
    window.addEventListener('documind-stats-update', handleUpdate);
    return () => window.removeEventListener('documind-stats-update', handleUpdate);
  }, []);

  if (!stats) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'doc':
        return (
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700/50">
            <svg className="w-4 h-4 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
        );
      case 'chunk':
        return (
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700/50">
            <svg className="w-4 h-4 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a1.5 1.5 0 01-1.5 1.5H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
          </div>
        );
      case 'session':
        return (
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700/50">
            <svg className="w-4 h-4 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
            </svg>
          </div>
        );
      case 'message':
        return (
          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700/50">
            <svg className="w-4 h-4 text-zinc-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
          </div>
        );
      default:
        return null;
    }
  };

  const items = [
    { label: t?.totalDocuments || 'Documents', value: stats.total_documents, iconType: 'doc', color: 'text-zinc-100' },
    { label: t?.totalChunks || 'Chunks', value: stats.total_chunks, iconType: 'chunk', color: 'text-zinc-100' },
    { label: t?.totalSessions || 'Sessions', value: stats.total_sessions, iconType: 'session', color: 'text-zinc-100' },
    { label: t?.totalMessages || 'Messages', value: stats.total_messages, iconType: 'message', color: 'text-zinc-100' },
  ];

  return (
    <div className="px-4 pb-4">
      <h3 className="text-2xs font-semibold text-zinc-500 uppercase tracking-wider mb-2.5 px-1">
        {t?.analytics || 'Analytics'}
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div key={item.label} className="group glass-card rounded-xl p-3 flex flex-col gap-3 hover:bg-white/[0.04] transition-colors cursor-default border border-transparent hover:border-white/[0.06]">
            {getIcon(item.iconType)}
            <div className="min-w-0">
              <div className={`text-xl font-black tracking-tight ${item.color} drop-shadow-sm`}>{item.value}</div>
              <div className="text-xs text-zinc-400 truncate font-medium mt-0.5">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
      {stats.total_storage_mb > 0 && (
        <div className="mt-3 glass-card rounded-xl px-4 py-3 flex items-center justify-between border border-white/[0.02]">
          <span className="text-xs font-medium text-zinc-500">{t?.storageUsed || 'Storage'}</span>
          <span className="text-sm font-bold text-zinc-300 bg-white/[0.04] px-2 py-1 rounded-md">{stats.total_storage_mb} MB</span>
        </div>
      )}
    </div>
  );
}
