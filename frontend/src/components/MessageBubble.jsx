/* MessageBubble — Rich message rendering with react-markdown */

import React, { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import SourceCard from './SourceCard';

const MarkdownComponents = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    const codeString = String(children).replace(/\n$/, '');

    if (!inline && match) {
      return (
        <div className="relative group my-3">
          <div className="flex items-center justify-between bg-zinc-800/80 px-4 py-1.5 rounded-t-lg border border-b-0 border-white/[0.06]">
            <span className="text-2xs font-mono text-zinc-400 uppercase tracking-wider">{match[1]}</span>
            <button
              onClick={() => navigator.clipboard.writeText(codeString)}
              className="text-2xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Copy
            </button>
          </div>
          <SyntaxHighlighter
            style={oneDark}
            language={match[1]}
            PreTag="div"
            customStyle={{
              margin: 0,
              borderTopLeftRadius: 0,
              borderTopRightRadius: 0,
              borderRadius: '0 0 0.5rem 0.5rem',
              fontSize: '0.82rem',
              border: '1px solid rgba(255,255,255,0.06)',
              borderTop: 'none',
            }}
            {...props}
          >
            {codeString}
          </SyntaxHighlighter>
        </div>
      );
    }

    return (
      <code className="font-mono text-[0.85em] bg-white/[0.06] px-1.5 py-0.5 rounded-md text-indigo-300" {...props}>
        {children}
      </code>
    );
  },
  p({ children }) {
    return <p className="mb-2.5 leading-relaxed">{children}</p>;
  },
  h1({ children }) {
    return <h1 className="text-xl font-bold mb-3 mt-5 text-zinc-100">{children}</h1>;
  },
  h2({ children }) {
    return <h2 className="text-lg font-semibold mb-2 mt-4 text-zinc-100">{children}</h2>;
  },
  h3({ children }) {
    return <h3 className="text-base font-semibold mb-2 mt-3 text-zinc-200">{children}</h3>;
  },
  ul({ children }) {
    return <ul className="list-disc list-inside mb-3 space-y-1 text-zinc-300">{children}</ul>;
  },
  ol({ children }) {
    return <ol className="list-decimal list-inside mb-3 space-y-1 text-zinc-300">{children}</ol>;
  },
  li({ children }) {
    return <li className="leading-relaxed">{children}</li>;
  },
  blockquote({ children }) {
    return (
      <blockquote className="border-l-3 border-indigo-400/50 pl-4 my-3 text-zinc-400 italic">
        {children}
      </blockquote>
    );
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto my-3 rounded-lg border border-white/[0.06]">
        <table className="w-full text-sm">{children}</table>
      </div>
    );
  },
  thead({ children }) {
    return <thead className="bg-white/[0.04] text-zinc-300">{children}</thead>;
  },
  th({ children }) {
    return <th className="px-3 py-2 text-left font-medium text-zinc-300">{children}</th>;
  },
  td({ children }) {
    return <td className="px-3 py-2 border-t border-white/[0.04] text-zinc-400">{children}</td>;
  },
  a({ href, children }) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
        {children}
      </a>
    );
  },
  strong({ children }) {
    return <strong className="font-semibold text-zinc-100">{children}</strong>;
  },
  hr() {
    return <hr className="border-white/[0.06] my-4" />;
  },
};

function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 max-w-[900px] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center overflow-hidden border border-white/10 ${
        isUser ? 'bg-zinc-800' : 'bg-zinc-900'
      }`}>
        <img 
          src={isUser ? "/user-avatar.jpg" : "/ai-avatar.jpg"} 
          alt={isUser ? "User" : "AI"} 
          className="w-full h-full object-cover bg-zinc-800"
          loading="lazy"
        />
      </div>

      {/* Content */}
      <div className={`min-w-0 ${isUser ? 'flex flex-col items-end' : 'flex-1'}`}>
        <div className={`text-left rounded-2xl px-5 py-3.5 ${
          isUser
            ? 'bg-zinc-800 text-zinc-100 rounded-tr-md border border-whiteTransparent/[0.05]'
            : 'bg-transparent text-zinc-300 rounded-tl-md'
        }`}>
          {isUser ? (
            <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose-documind">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={MarkdownComponents}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Sources */}
        {!isUser && message.sources?.length > 0 && (
          <div className="mt-3 space-y-2">
            <span className="text-2xs font-medium text-zinc-500 uppercase tracking-wider">
              Sources ({message.sources.length})
            </span>
            <div className="grid gap-2">
              {message.sources.map((source, i) => (
                <SourceCard key={i} source={source} index={i + 1} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(MessageBubble);
