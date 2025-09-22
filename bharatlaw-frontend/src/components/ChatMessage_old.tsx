import React, { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  User,
  Scale,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Database,
  Gavel,
  Copy,
  Check,
  Shield,
  AlertTriangle,
  Flag
} from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  source?: 'vector_db' | 'fallback_llm' | 'cancelled' | 'error' | 'vector_db_langchain' | 'intent_classifier' | 'error_langchain' // Updated source type
  timestamp: Date
  request_id?: string // Added request_id
}

interface ChatMessageProps {
  message: Message
  onRegenerate: (messageId: string) => void
  isLoading: boolean
  onFeedback: (messageId: string, rating: 'helpful' | 'not_helpful', comment?: string) => void
  isStreaming?: boolean
  streamingText?: string
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onRegenerate,
  isLoading,
  onFeedback,
  isStreaming = false,
  streamingText = ''
}) => {
  const [copied, setCopied] = useState(false)
  const [showComment, setShowComment] = useState(false)
  const [comment, setComment] = useState('')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy text:', error)
    }
  }

  const handleRegenerate = () => {
    onRegenerate(message.id)
  }

  const handleReportInaccuracy = () => {
    setShowComment(true)
  }

  const handleCommentSubmit = () => {
    onFeedback(message.id, 'not_helpful', comment)
    setShowComment(false)
    setComment('')
  }

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // 👤 User Message
  if (message.type === 'user') {
    return (
      <div className="flex items-start space-x-4 justify-end animate-slide-in-right">
        <div className="card max-w-4xl flex-1">
          <div className="card-body">
            <p className="text-white leading-relaxed font-sans">{message.content}</p>
            <p className="text-gray-400 text-xs mt-3 font-sans">{formatTime(message.timestamp)}</p>
          </div>
        </div>
        <div className="w-10 h-10 bg-white border border-gray-300 flex items-center justify-center flex-shrink-0 shadow-md">
          <Gavel className="w-5 h-5 text-black" />
        </div>
      </div>
    )
  }

  // 🤖 Assistant Message
  return (
    <div className="flex items-start space-x-4 animate-slide-in-left">
      <div className="w-10 h-10 bg-white border border-gray-300 flex items-center justify-center flex-shrink-0 shadow-md relative">
        <Scale className="w-5 h-5 text-black" />
        <div className="absolute inset-0 bg-white blur-lg opacity-30 animate-subtle-pulse" />
      </div>

      <div className="flex-1 space-y-4">
        {/* Source Badge */}
        {message.source && message.source !== 'cancelled' && (
          <div className="flex items-center space-x-2">
            {message.source === 'vector_db' ? (
              <div className="inline-flex items-center space-x-2 bg-blue-900/30 px-3 py-1 border border-blue-700/50 rounded-full">
                <Database className="w-3 h-3 text-blue-400" />
                <span className="text-blue-300 text-xs font-sans font-medium">Legal Database</span>
                <Shield className="w-3 h-3 text-blue-400 animate-subtle-pulse" />
              </div>
            ) : (
              <div className="inline-flex items-center space-x-2 bg-yellow-900/30 px-3 py-1 border border-yellow-700/50 rounded-full">
                <Gavel className="w-3 h-3 text-yellow-300" />
                <span className="text-yellow-300 text-xs font-sans font-medium">General AI Knowledge</span>
                <AlertTriangle className="w-3 h-3 text-yellow-300 animate-subtle-pulse" />
              </div>
            )}
          </div>
        )}

        <div className="card">
          <div className="card-body">
            {/* Assistant Message Content */}
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Custom styling for markdown elements
                  h1: ({ children }) => <h1 className="text-2xl font-bold text-white mb-4 mt-6 first:mt-0">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-bold text-white mb-3 mt-5 first:mt-0">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-semibold text-white mb-2 mt-4 first:mt-0">{children}</h3>,
                  h4: ({ children }) => <h4 className="text-base font-semibold text-white mb-2 mt-3 first:mt-0">{children}</h4>,
                  p: ({ children }) => <p className="text-gray-100 leading-relaxed font-sans mb-4 last:mb-0">{children}</p>,
                  strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
                  em: ({ children }) => <em className="italic text-gray-200">{children}</em>,
                  ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-4 text-gray-100">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-4 text-gray-100">{children}</ol>,
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-blue-500 pl-4 italic text-gray-300 my-4 bg-gray-800/50 py-2 px-3 rounded-r">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children, ...props }) => (
                    <code className="bg-gray-800 px-2 py-1 rounded text-sm text-blue-300 font-mono" {...props}>
                      {children}
                    </code>
                  ),
                  pre: ({ children }) => (
                    <pre className="bg-gray-800 p-4 rounded-lg overflow-x-auto mb-4 text-sm text-blue-300 font-mono">
                      {children}
                    </pre>
                  ),
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      className="text-blue-400 hover:text-blue-300 underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {children}
                    </a>
                  ),
                  hr: () => <hr className="border-gray-700 my-6" />,
                  table: ({ children }) => (
                    <div className="overflow-x-auto mb-4">
                      <table className="min-w-full border-collapse border border-gray-700">
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-gray-700 px-4 py-2 text-left font-semibold text-white bg-gray-800">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-gray-700 px-4 py-2 text-gray-100">
                      {children}
                    </td>
                  ),
                }}
              >
                {isStreaming ? streamingText : message.content}
              </ReactMarkdown>
              {isLoading && !isStreaming && message.content === '' && (
                <div className="flex items-center space-x-2 mt-4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                  <span className="text-gray-400 text-sm font-sans">AI is thinking...</span>
                </div>
              )}
              {isStreaming && (
                <div className="flex items-center space-x-2 mt-4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span className="text-blue-400 text-sm font-sans">AI is responding...</span>
                </div>
              )}
            </div>

            {/* Timestamp */}
            <div className="card-footer">
              <p className="text-gray-400 text-xs font-sans">{formatTime(message.timestamp)}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {message.source !== 'cancelled' && (
          <div className="flex items-center space-x-2 flex-wrap gap-2">
            <button
              onClick={handleCopy}
              className="btn-ghost"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span className="text-white font-sans">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="font-sans">Copy</span>
                </>
              )}
            </button>

            <button
              onClick={handleRegenerate}
              disabled={isLoading}
              className="btn-ghost"
            >
              <RotateCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="font-sans">{isLoading ? 'Regenerating...' : 'Regenerate'}</span>
            </button>

            <button onClick={() => onFeedback(message.id, 'helpful')} className="btn-ghost">
              <ThumbsUp className="w-4 h-4" />
              <span className="font-sans">Helpful</span>
            </button>

            <button onClick={() => onFeedback(message.id, 'not_helpful')} className="btn-ghost hover:text-red-400 hover:bg-red-400/10">
              <ThumbsDown className="w-4 h-4" />
              <span className="font-sans">Not Helpful</span>
            </button>

            <button onClick={handleReportInaccuracy} className="btn-ghost hover:text-yellow-400 hover:bg-yellow-400/10">
              <Flag className="w-4 h-4" />
              <span className="font-sans">Report</span>
            </button>
          </div>
        )}
        {showComment && (
          <div className="mt-4">
            <textarea
              className="w-full p-2 bg-gray-800 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              placeholder="Please provide more details about the inaccuracy..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="flex justify-end space-x-2 mt-2">
              <button onClick={() => setShowComment(false)} className="px-4 py-2 text-sm text-gray-300 hover:text-white">Cancel</button>
              <button onClick={handleCommentSubmit} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-md">Submit</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatMessage



