import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { User, Scale, ThumbsUp, ThumbsDown, RotateCcw, Database, Gavel, Copy, Check, Shield, AlertTriangle, Flag } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  source?: 'vector_db' | 'fallback_llm' | 'cancelled' | 'error' | 'vector_db_langchain' | 'intent_classifier' | 'error_langchain' | 'advanced_rag_pinecone' | 'error_advanced_rag';
  timestamp: Date;
  request_id?: string;
  message_db_id?: number;
}

interface ChatMessageProps {
  message: Message;
  onRegenerate: (messageId: string) => void;
  isLoading: boolean;
  onFeedback: (messageId: string, rating: 'helpful' | 'not_helpful', comment?: string) => void;
}

const CodeBlock = ({ node, inline, className, children, ...props }: any) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeRef = useRef<HTMLDivElement>(null);

  const handleCopy = () => {
    if (codeRef.current) {
      const code = codeRef.current.innerText;
      navigator.clipboard.writeText(code).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return !inline && match ? (
    <div className="relative my-6 rounded-lg bg-gray-800/80 border border-gray-700/60 shadow-lg overflow-hidden" ref={codeRef}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/60 bg-gray-900/50">
        <span className="text-sm font-medium text-gray-300 font-mono improved-readability">{match[1]}</span>
        <button onClick={handleCopy} className="flex items-center space-x-2 text-sm text-gray-400 hover:text-white transition-colors font-body improved-readability hover:bg-gray-700/50 px-2 py-1 rounded">
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span>{copied ? 'Copied!' : 'Copy'}</span>
        </button>
      </div>
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={match[1]}
        PreTag="div"
        className="text-sm leading-relaxed"
        {...props}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    </div>
  ) : (
    <code className="bg-gray-700/60 text-gold rounded px-1.5 py-0.5 font-mono text-sm border border-gold/20 improved-readability" {...props}>
      {children}
    </code>
  );
};

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onRegenerate, isLoading, onFeedback }) => {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [copied, setCopied] = useState(false);

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const handleFeedbackSubmit = () => {
    onFeedback(message.id, 'not_helpful', feedbackComment);
    setShowFeedbackForm(false);
    setFeedbackComment('');
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  if (message.type === 'user') {
    return (
      <div className="flex items-start space-x-3 md:space-x-4 justify-end">
        <div className="max-w-[85%] md:max-w-2xl w-full bg-gradient-to-r from-gold/20 to-yellow-500/20 border border-gold/30 rounded-2xl p-4 md:p-5 shadow-lg backdrop-blur-sm overflow-hidden">
          <p className="text-white leading-relaxed font-body whitespace-pre-wrap break-words text-sm md:text-base improved-readability overflow-wrap-anywhere">{message.content}</p>
          <p className="text-gold/70 text-xs md:text-sm mt-3 md:mt-4 font-body text-right improved-readability">{formatTime(message.timestamp)}</p>
        </div>
        <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 border border-white/20 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg backdrop-blur-md">
          <User className="w-4 h-4 md:w-5 md:h-5 text-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3 md:space-x-4">
      <div className="w-8 h-8 md:w-10 md:h-10 bg-white/10 border border-white/20 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg backdrop-blur-md">
        <Scale className="w-4 h-4 md:w-5 md:h-5 text-white" />
      </div>
      <div className="flex-1 space-y-2 md:space-y-3 min-w-0">
        {message.source && message.source !== 'cancelled' && (
          <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-xs font-body font-medium improved-readability ${message.source === 'vector_db' ? 'bg-gold/20 border-gold/30 text-gold' : 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400'}`}>
            {message.source === 'vector_db' ? <Database size={14} /> : <Gavel size={14} />}
            <span>{message.source === 'vector_db' ? 'Legal Database' : 'General AI Knowledge'}</span>
            {message.source === 'vector_db' ? <Shield size={14} className="text-gold" /> : <AlertTriangle size={14} className="text-yellow-400" />}
          </div>
        )}
        <div className="w-full bg-gray-800/70 border border-gray-700/50 rounded-2xl p-3 md:p-4 shadow-lg backdrop-blur-sm overflow-hidden">
          {isLoading && !message.content ? (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gold rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-gold rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gold rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
              <span className="text-gold/70 text-sm font-body improved-readability">BharatLaw AI is thinking...</span>
            </div>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code: CodeBlock,
                h1: ({ ...props }) => <h1 className="text-3xl font-bold text-white mb-6 mt-8 first:mt-0 font-heading leading-tight improved-readability" {...props} />,
                h2: ({ ...props }) => <h2 className="text-2xl font-semibold text-white mb-4 mt-6 first:mt-0 font-heading leading-tight improved-readability" {...props} />,
                h3: ({ ...props }) => <h3 className="text-xl font-semibold text-white mb-3 mt-5 first:mt-0 font-heading leading-snug improved-readability" {...props} />,
                h4: ({ ...props }) => <h4 className="text-lg font-semibold text-white mb-3 mt-4 first:mt-0 font-heading leading-snug improved-readability" {...props} />,
                p: ({ ...props }) => <p className="text-white leading-relaxed font-body mb-4 last:mb-0 text-base improved-readability" {...props} />,
                ul: ({ ...props }) => <ul className="list-disc list-inside space-y-2 mb-4 text-white font-body text-base leading-relaxed improved-readability ml-4" {...props} />,
                ol: ({ ...props }) => <ol className="list-decimal list-inside space-y-2 mb-4 text-white font-body text-base leading-relaxed improved-readability ml-4" {...props} />,
                li: ({ ...props }) => <li className="leading-relaxed improved-readability" {...props} />,
                blockquote: ({ ...props }) => <blockquote className="mt-6 border-l-2 border-gold pl-6 italic text-gold/90 font-body text-base leading-relaxed improved-readability" {...props} />,
                strong: ({ ...props }) => <strong className="font-semibold text-white improved-readability" {...props} />,
                em: ({ ...props }) => <em className="italic text-gold/90 improved-readability" {...props} />,
                hr: ({ ...props }) => <hr className="border-gray-600 my-8 improved-readability" {...props} />,
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
          <div className="text-gray-400/80 text-sm mt-4 font-body text-right improved-readability">{formatTime(message.timestamp)}</div>
        </div>
        {message.source !== 'cancelled' && !isLoading && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button onClick={handleCopyMessage} className="flex items-center space-x-1.5 px-2 md:px-3 py-1.5 rounded-full bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 transition-all duration-200 text-blue-400 hover:text-white text-xs md:text-sm font-body improved-readability hover:scale-105">
              {copied ? <Check size={12} className="md:w-[14px] md:h-[14px]" /> : <Copy size={12} className="md:w-[14px] md:h-[14px]" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button onClick={() => onFeedback(message.id, 'helpful')} className="flex items-center space-x-1.5 px-2 md:px-3 py-1.5 rounded-full bg-gold/20 hover:bg-gold/30 border border-gold/30 transition-all duration-200 text-gold hover:text-white text-xs md:text-sm font-body improved-readability hover:scale-105">
              <ThumbsUp size={12} className="md:w-[14px] md:h-[14px]" />
              <span>Helpful</span>
            </button>
            <button onClick={() => setShowFeedbackForm(true)} className="flex items-center space-x-1.5 px-2 md:px-3 py-1.5 rounded-full bg-gold/20 hover:bg-gold/30 border border-gold/30 transition-all duration-200 text-gold hover:text-white text-xs md:text-sm font-body improved-readability hover:scale-105">
              <ThumbsDown size={12} className="md:w-[14px] md:h-[14px]" />
              <span>Not Helpful</span>
            </button>
            <button onClick={() => onRegenerate(message.id)} className="flex items-center space-x-1.5 px-2 md:px-3 py-1.5 rounded-full bg-gold/20 hover:bg-gold/30 border border-gold/30 transition-all duration-200 text-gold hover:text-white text-xs md:text-sm font-body improved-readability hover:scale-105">
              <RotateCcw size={12} className="md:w-[14px] md:h-[14px]" />
              <span>Regenerate</span>
            </button>
          </div>
        )}
        {showFeedbackForm && (
          <div className="p-4 mt-2 rounded-lg bg-gray-800/70 border border-gray-700/50">
            <textarea
              className="w-full p-2 bg-gray-900/50 border border-gray-600 rounded-md text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
              placeholder="Please provide more details..."
              value={feedbackComment}
              onChange={(e) => setFeedbackComment(e.target.value)}
            />
            <div className="flex justify-end space-x-2 mt-2">
              <button onClick={() => setShowFeedbackForm(false)} className="px-4 py-2 text-sm text-gray-300 hover:text-white font-body rounded-md hover:bg-gray-700/50 transition-colors improved-readability">Cancel</button>
              <button onClick={handleFeedbackSubmit} className="px-4 py-2 text-sm text-white bg-gradient-to-r from-gold to-yellow-500 rounded-md font-body hover:from-gold/90 hover:to-yellow-500/90 transition-all duration-200 improved-readability hover:scale-105">Submit</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
