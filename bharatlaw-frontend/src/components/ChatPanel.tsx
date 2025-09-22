import React, { useState, useEffect, useRef } from 'react';
import { Send, StopCircle, Scale, PanelLeftOpen, Database, Gavel, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import ChatMessage from './ChatMessage';
import { chatWithAI, cancelChat, sendFeedback, getMessagesForConversation, startStreamChat, chatWithAISignedStreaming } from '../utils/api';
import TextareaAutosize from 'react-textarea-autosize';
import Toast from './Toast';
import OAuthLogin from './OAuthLogin';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { EnhancedChatInput } from './ui/enhanced-chat-input';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  source?: 'vector_db' | 'fallback_llm' | 'cancelled' | 'error' | 'vector_db_langchain' | 'intent_classifier' | 'error_langchain' | 'advanced_rag_pinecone' | 'error_advanced_rag';
  timestamp: Date;
  request_id?: string;
  message_db_id?: number;
}

interface ChatPanelProps {
  conversationId: number | undefined;
  setConversationId: (id: number) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ conversationId, setConversationId, isSidebarOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Add keyboard shortcut for stop functionality
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '.' && isLoading && currentRequestId) {
        e.preventDefault();
        handleStopGeneration();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isLoading, currentRequestId]);

  useEffect(() => {
    if (conversationId) {
      const fetchMessages = async () => {
        setIsLoading(true);
        try {
          const fetchedMessages = await getMessagesForConversation(conversationId);
          const formattedMessages: Message[] = fetchedMessages.map(m => ({
            id: m.id.toString(),
            type: m.type as 'user' | 'assistant',
            content: m.content,
            source: m.source as any,
            timestamp: new Date(m.timestamp),
            message_db_id: m.id,
          }));
          setMessages(formattedMessages);
        } catch (error) {
          setToastMessage('Failed to load chat history.');
          setMessages([]);
        }
        setIsLoading(false);
      };
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessageContent = inputValue.trim();
    const tempId = Date.now().toString();
    const userMessage: Message = {
      id: tempId,
      type: 'user',
      content: userMessageContent,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const assistantMessageId = (Date.now() + 1).toString();
    const assistantPlaceholder: Message = {
        id: assistantMessageId,
        type: 'assistant',
        content: '',
        timestamp: new Date(),
        source: undefined,
    };
    setMessages(prev => [...prev, assistantPlaceholder]);

    try {
      console.log('Starting stream chat request');
      console.log('Current conversationId:', conversationId);

      // Step 1: Start the stream and get signed URL
      const streamStartResponse = await startStreamChat(userMessageContent, conversationId);
      console.log('Stream start response:', streamStartResponse);

      setCurrentRequestId(streamStartResponse.request_id);

      // Step 2: Connect to streaming endpoint with signed URL
      const eventSource = chatWithAISignedStreaming(
        streamStartResponse.signed_url,
        // onChunk callback - accumulate content
        (chunk: string) => {
          setMessages(prev => prev.map(m =>
            m.id === assistantMessageId
              ? { ...m, content: m.content + chunk }
              : m
          ));
        },
        // onComplete callback
        (response) => {
          console.log('Streaming completed:', response);
          console.log('Current conversationId before update:', conversationId);
          console.log('Response conversation_id:', response.conversation_id);

          // Update the message with final metadata
          setMessages(prev => prev.map(m =>
            m.id === assistantMessageId
              ? {
                  ...m,
                  source: response.source,
                  request_id: response.request_id
                }
              : m
          ));

          // Always update conversationId if we get one (for both new and existing conversations)
          if (response.conversation_id) {
            console.log('Setting/updating conversationId:', response.conversation_id);
            setConversationId(response.conversation_id);
          }

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onError callback
        (error) => {
          console.error('Streaming error:', error);

          const errorMessage: Message = {
            id: assistantMessageId,
            type: 'assistant',
            content: `I apologize, but I encountered an error. Error: ${error.message}. Please try again.`,
            source: 'error',
            timestamp: new Date(),
          };
          setMessages(prev => prev.map(m => m.id === assistantMessageId ? errorMessage : m));

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onCancelled callback
        () => {
          console.log('Streaming cancelled');

          const cancelledMessage: Message = {
            id: assistantMessageId,
            type: 'assistant',
            content: 'Response generation was cancelled by user.',
            source: 'cancelled',
            timestamp: new Date(),
          };
          setMessages(prev => prev.map(m => m.id === assistantMessageId ? cancelledMessage : m));

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onPing callback (heartbeat)
        () => {
          console.log('Heartbeat received');
        }
      );

    } catch (error) {
      console.error('Error starting stream:', error);

      const errorMessage: Message = {
        id: assistantMessageId,
        type: 'assistant',
        content: `I apologize, but I encountered an error. Error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        source: 'error',
        timestamp: new Date(),
      };
      setMessages(prev => prev.map(m => m.id === assistantMessageId ? errorMessage : m));

      setIsLoading(false);
      setCurrentRequestId(null);
    }
  };

  const handleStopGeneration = async () => {
    if (currentRequestId) {
      console.log('Stopping generation for request:', currentRequestId);
      setIsLoading(false);

      try {
        await cancelChat(currentRequestId);
        setToastMessage('Response generation stopped.');

        // Update the message to show it was cancelled
        setMessages(prev => prev.map(m => {
            if (m.request_id === currentRequestId) {
                return {
                  ...m,
                  content: m.content || 'Response generation was stopped by user.',
                  source: 'cancelled'
                };
            }
            return m;
        }));
      } catch (error) {
        console.error('Error cancelling response:', error);
        setToastMessage('Error stopping response generation.');
      } finally {
        setCurrentRequestId(null);
      }
    }
  };

  const handleFeedback = async (messageId: string, rating: 'helpful' | 'not_helpful') => {
    const message = messages.find(m => m.id === messageId);
    if (!message || !message.message_db_id) {
        setToastMessage('Cannot submit feedback for this message.');
        return;
    }
    try {
      await sendFeedback(message.message_db_id, rating);
      setToastMessage('Thank you for your feedback!');
    } catch (error) {
      setToastMessage('Failed to submit feedback.');
    }
  };

  const handleRegenerate = async (messageId: string) => {
    // Find the assistant message to regenerate
    const assistantMessage = messages.find(m => m.id === messageId && m.type === 'assistant');
    if (!assistantMessage) {
      setToastMessage('Cannot regenerate this message.');
      return;
    }

    // Find the corresponding user message (should be the previous message)
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex === 0) {
      setToastMessage('Cannot regenerate the first message.');
      return;
    }

    const userMessage = messages[messageIndex - 1];
    if (!userMessage || userMessage.type !== 'user') {
      setToastMessage('Cannot find the corresponding user message to regenerate.');
      return;
    }

    // Replace the assistant message with a placeholder for regeneration
    const regeneratingMessage: Message = {
      id: assistantMessage.id,
      type: 'assistant',
      content: '',
      timestamp: new Date(),
      source: undefined,
    };

    setMessages(prev => prev.map(m =>
      m.id === messageId ? regeneratingMessage : m
    ));

    // Set loading state and regenerate
    setIsLoading(true);

    try {
      // Start streaming with the user message content
      const streamStartResponse = await startStreamChat(userMessage.content, conversationId);

      setCurrentRequestId(streamStartResponse.request_id);

      // Connect to streaming endpoint
      chatWithAISignedStreaming(
        streamStartResponse.signed_url,
        // onChunk callback
        (chunk: string) => {
          setMessages(prev => prev.map(m =>
            m.id === messageId
              ? { ...m, content: m.content + chunk }
              : m
          ));
        },
        // onComplete callback
        (response) => {
          setMessages(prev => prev.map(m =>
            m.id === messageId
              ? {
                  ...m,
                  source: response.source,
                  request_id: response.request_id
                }
              : m
          ));

          if (response.conversation_id && !conversationId) {
            setConversationId(response.conversation_id);
          }

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onError callback
        (error) => {
          const errorMessage: Message = {
            id: messageId,
            type: 'assistant',
            content: `I apologize, but I encountered an error during regeneration. Error: ${error.message}. Please try again.`,
            source: 'error',
            timestamp: new Date(),
          };
          setMessages(prev => prev.map(m => m.id === messageId ? errorMessage : m));

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onCancelled callback
        () => {
          const cancelledMessage: Message = {
            id: messageId,
            type: 'assistant',
            content: 'Response regeneration was cancelled by user.',
            source: 'cancelled',
            timestamp: new Date(),
          };
          setMessages(prev => prev.map(m => m.id === messageId ? cancelledMessage : m));

          setIsLoading(false);
          setCurrentRequestId(null);
        },
        // onPing callback
        () => {}
      );

    } catch (error) {
      const errorMessage: Message = {
        id: messageId,
        type: 'assistant',
        content: `I apologize, but I encountered an error during regeneration. Error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        source: 'error',
        timestamp: new Date(),
      };
      setMessages(prev => prev.map(m => m.id === messageId ? errorMessage : m));

      setIsLoading(false);
      setCurrentRequestId(null);
    }
  };

  const WelcomeScreen = () => {
    if (!user) {
      // Unauthenticated user - show login screen (keep existing)
      return (
        <div className="flex flex-col items-center justify-center min-h-full text-center px-4 md:px-6 py-8 md:py-12" style={{ contain: 'layout style paint' }}>
            <div className="max-w-4xl mx-auto space-y-8 md:space-y-12">
                {/* Logo and Branding */}
                <div className="space-y-8">
                    <div className="relative w-24 h-24 mx-auto">
                        <div className="absolute inset-0 bg-white rounded-full animate-pulse shadow-2xl shadow-white/30" />
                        <div className="relative w-full h-full bg-white rounded-full flex items-center justify-center border-4 border-gray-200 shadow-xl">
                            <Scale className="w-12 h-12 text-black" />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl lg:text-5xl font-bold text-white" style={{ fontFamily: 'serif', contain: 'layout style paint', willChange: 'auto' }}>
                            BharatLaw<span className="text-gray-400">AI</span>
                        </h1>
                        <p className="text-lg lg:text-xl text-gray-300 font-light max-w-3xl mx-auto leading-relaxed">
                            Your trusted AI legal assistant for Indian law. Get accurate, reliable answers grounded in verified legal documents.
                        </p>
                    </div>
                </div>

                {/* Feature Cards - Lazy loaded for better LCP */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 w-full" style={{ contentVisibility: 'auto' }}>
                    <div className="group card-elegant p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
                        <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-500/30 transition-colors">
                            <Database className="w-6 h-6 text-blue-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Legal Database</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">Access to Central Acts and Supreme Court judgments</p>
                    </div>

                    <div className="group card-elegant p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
                        <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-500/30 transition-colors">
                            <Gavel className="w-6 h-6 text-green-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Expert Analysis</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">AI-powered legal research and interpretation</p>
                    </div>

                    <div className="group card-elegant p-6 text-center hover:transform hover:scale-105 transition-all duration-300">
                        <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-500/30 transition-colors">
                            <Shield className="w-6 h-6 text-purple-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Verified Sources</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">Responses based on official legal documents</p>
                    </div>
                </div>

                {/* OAuth Login Section */}
                <div className="space-y-6">
                  <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 max-w-md mx-auto">
                    <h3 className="text-lg font-semibold text-white mb-4">Get Started</h3>
                    <OAuthLogin />

                    <div className="mt-4 text-center">
                      <span className="text-gray-400 text-sm">or</span>
                    </div>

                    <div className="mt-4 space-y-2">
                      <Link
                        to="/login"
                        className="w-full inline-flex items-center justify-center px-4 py-3 bg-transparent border border-gray-600 text-gray-300 hover:text-white hover:border-gray-400 rounded-lg transition-all duration-300"
                      >
                        Sign In with Email
                      </Link>
                      <Link
                        to="/register"
                        className="w-full inline-flex items-center justify-center px-4 py-3 bg-transparent border border-gray-600 text-gray-300 hover:text-white hover:border-gray-400 rounded-lg transition-all duration-300"
                      >
                        Create Account
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="space-y-6">
                    <div className="bg-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 max-w-2xl mx-auto">
                        <p className="text-gray-300 mb-3 font-medium">Ready to get started?</p>
                        <p className="text-gray-400 text-sm leading-relaxed">Ask any legal question below and get instant, AI-powered assistance backed by Indian legal documents and precedents.</p>
                    </div>

                    <div className="flex items-center justify-center space-x-3 text-gray-500 text-sm">
                        <Scale className="w-4 h-4" />
                        <span>⚖️ Not Legal Advice • Educational Use Only</span>
                    </div>
                </div>
            </div>
        </div>
      );
    } else {
      // Authenticated user - clean, minimal welcome screen
      return (
        <div className="flex flex-col items-center justify-center min-h-full px-6">
          {/* Clean, minimal design - just the input form centered */}
        </div>
      );
    }
  };

  const hasMessages = messages.length > 0 || isLoading;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-900 to-black relative overflow-hidden">

      {/* Toast Notifications */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

      {/* Main Chat Area */}
      <div className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800/50 ${
        hasMessages ? 'pb-32 md:pb-32' : '' // Add bottom padding only when there are messages, responsive for mobile
      }`}>
        {messages.length === 0 && !isLoading ? (
          <WelcomeScreen />
        ) : (
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-4 md:py-8 space-y-4 md:space-y-8">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className="animate-fadeInUp"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animationFillMode: 'both'
                }}
              >
                <ChatMessage
                  message={message}
                  isLoading={isLoading && message.content === ''}
                  onFeedback={handleFeedback}
                  onRegenerate={handleRegenerate}
                />
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area - Positioned differently for new chats vs existing conversations */}
      <motion.div
        className={`z-40 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent pb-6 pt-4 ${
          hasMessages
            ? // When there are messages - fixed at bottom (ChatGPT style)
              `fixed bottom-0 ${isSidebarOpen ? 'left-80 md:left-80 right-0' : 'left-0 right-0'}`
            : // When no messages - centered vertically (clean new chat experience)
              'absolute inset-0 flex items-center justify-center'
        }`}
        animate={{
          y: hasMessages ? 0 : 0, // Smooth transition
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
          mass: 0.8,
          duration: 0.6, // Slower, more elegant transition
        }}
      >
        <div className={`${hasMessages ? 'max-w-4xl mx-auto px-4' : 'w-full max-w-2xl mx-auto px-4 md:px-6'}`}>
          {isLoading && currentRequestId && hasMessages ? (
            <div className="flex items-center justify-center mb-4">
              <div className="flex items-center space-x-2 text-sm font-body text-gold/70 improved-readability">
                <div className="w-2 h-2 bg-gold rounded-full animate-pulse"></div>
                <span>Generating response...</span>
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="p-2 rounded-full text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
                  title="Stop Generation (Ctrl+.)"
                >
                  <StopCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : null}

          <EnhancedChatInput
            placeholders={[
              "Ask about Indian Constitution amendments...",
              "What are the rights under Article 21?",
              "Explain Section 498A IPC...",
              "How to file a PIL in Supreme Court?",
              "What is the procedure for divorce under Hindu Marriage Act?",
              "Explain the doctrine of basic structure...",
              "What are the grounds for criminal appeal?",
              "How does the RTI Act work?",
              "Explain the concept of judicial review...",
              "What is the limitation period for civil suits?",
            ]}
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSubmit}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default ChatPanel;