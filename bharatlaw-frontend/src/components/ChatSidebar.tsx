import React, { useState, useEffect } from 'react';
import { getConversations, deleteConversation, type Conversation } from '../utils/api';
import { PlusCircle, History, MessageSquare, Trash2, PanelLeftClose } from 'lucide-react';
import ConfirmationDialog from './ConfirmationDialog';

interface ChatSidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onSelectConversation: (conversation: Conversation) => void;
  onNewChat: () => void;
  activeConversationId?: number;
  isResizable?: boolean; // New prop to indicate resizable mode
}

// Note: isOpen and toggleSidebar are kept for compatibility but no longer used
// since the sidebar is now always visible and resizable

const ChatSidebar: React.FC<ChatSidebarProps> = ({ isOpen, toggleSidebar, onSelectConversation, onNewChat, activeConversationId, isResizable = false }) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [conversationToDeleteId, setConversationToDeleteId] = useState<number | null>(null);
  const [deletingConversationId, setDeletingConversationId] = useState<number | null>(null);

  const fetchConversations = async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedConversations = await getConversations();
      setConversations(fetchedConversations);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch conversations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const handleDeleteConversation = async (e: React.MouseEvent, convId: number) => {
    e.stopPropagation();
    setConversationToDeleteId(convId);
    setShowConfirmDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (conversationToDeleteId === null || deletingConversationId !== null) return;

    // Prevent multiple simultaneous delete operations
    const conversationIdToDelete = conversationToDeleteId;
    setDeletingConversationId(conversationIdToDelete);
    setConversationToDeleteId(null);
    setShowConfirmDialog(false);

    try {
      await deleteConversation(conversationIdToDelete);

      // Update local state immediately to remove the conversation
      setConversations(prev => prev.filter(conv => conv.id !== conversationIdToDelete));

      // Check if we need to start a new chat
      if (activeConversationId === conversationIdToDelete) {
        onNewChat();
      }

      // Refresh conversations in background (don't await to avoid blocking UI)
      fetchConversations();

    } catch (err: any) {
      setError(err.message || 'Failed to delete conversation.');
    } finally {
      setDeletingConversationId(null);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
    setConversationToDeleteId(null);
  };

  return (
    <div className={`bg-gray-900/90 backdrop-blur-md border-r border-gray-700/50 flex flex-col h-full transition-all duration-300 ease-in-out shadow-xl shadow-black/50 ${
      isResizable
        ? 'w-full p-4 md:p-6' // Full width when resizable (ResizablePanel controls width), responsive padding
        : isOpen
          ? 'w-80 max-w-sm p-4 md:p-6' // Fixed width when open and not resizable, responsive padding
          : 'w-12 md:w-16 p-2 md:p-3' // Collapsed width when closed
    }`}>
      <div className={`flex justify-between items-center mb-4 md:mb-6 transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
        <h2 className="text-lg md:text-xl font-bold text-white font-heading improved-readability">
          <span>Chat History</span>
        </h2>
        <div className="flex items-center space-x-1 md:space-x-2">
          <button
            onClick={onNewChat}
            className="p-2 md:p-2.5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 hover:scale-105 group"
            title="Start New Chat"
            aria-label="Start New Chat"
          >
            <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
          </button>
          <button
            onClick={toggleSidebar}
            className="p-2 md:p-2.5 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 hover:scale-105"
            title="Close Sidebar"
            aria-label="Close Sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsed state toggle button */}
      {!isOpen && (
        <div className="flex items-center justify-center py-2 md:py-3">
          <button
            onClick={toggleSidebar}
            className="p-2 md:p-3 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 hover:scale-105 border border-gray-600/30 hover:border-gray-500/50 shadow-sm hover:shadow-md"
            title="Open Chat History"
            aria-label="Open Chat History"
          >
            <History className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      )}

      <div className={`flex-1 overflow-y-auto transition-opacity duration-200 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800/50 ${isOpen ? 'opacity-100 block' : 'opacity-0 hidden'}`}>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white/70"></div>
            <span className="ml-3 text-gray-400 font-body improved-readability">Loading conversations...</span>
          </div>
        ) : error ? (
          <div className="text-center text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-4 mx-2">
            <svg className="w-6 h-6 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-sm font-body improved-readability">{error}</p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-gray-400 font-body improved-readability mb-2">No conversations yet</p>
            <p className="text-gray-500 text-sm font-body improved-readability">Start a new chat to see it here</p>
          </div>
        ) : (
          <div className="space-y-2 pb-4">
            {conversations.map((conv, index) => (
              <div
                key={conv.id}
                className={`group relative rounded-xl transition-all duration-300 cursor-pointer border overflow-hidden
                    ${
                      activeConversationId === conv.id
                        ? 'bg-gold/20 text-white border-gold/50 shadow-lg shadow-gold/20 transform scale-[1.02]'
                        : 'bg-gray-800/40 hover:bg-gray-700/60 text-gray-300 border-gray-700/30 hover:border-gray-600/50 hover:transform hover:scale-[1.01]'
                    }`}
                style={{
                  animationDelay: `${index * 50}ms`,
                  animation: 'fadeInUp 0.3s ease-out forwards'
                }}
              >
                <div
                  className="flex items-center justify-between p-3 md:p-4"
                  onClick={() => onSelectConversation(conv)}
                >
                  <div className="flex items-center space-x-3 min-w-0 flex-grow">
                    <div className={`p-2.5 rounded-lg transition-all duration-200 ${
                      activeConversationId === conv.id
                        ? 'bg-gold/30 shadow-lg'
                        : 'bg-gray-700/50 group-hover:bg-gray-600/60'
                    }`}>
                      <MessageSquare className="w-4 h-4 flex-shrink-0" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="truncate text-sm font-semibold block leading-tight mb-1">
                        {conv.title || `Conversation ${conv.id}`}
                      </h4>
                      <p className="text-xs opacity-70 font-medium">
                        {new Date(conv.created_at).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(e, conv.id)}
                    disabled={deletingConversationId === conv.id}
                    className="flex-shrink-0 p-2 md:p-2.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/40 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 border border-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    title={deletingConversationId === conv.id ? "Deleting..." : "Delete Conversation"}
                  >
                    {deletingConversationId === conv.id ? (
                      <div className="w-4 h-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {/* Subtle gradient border effect */}
                <div className={`absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-300 ${
                  activeConversationId === conv.id
                    ? 'bg-gradient-to-r from-gold/20 via-transparent to-gold/20 opacity-100'
                    : 'opacity-0 group-hover:opacity-50'
                }`} />
              </div>
            ))}
          </div>
        )}
      </div>
      {showConfirmDialog && (
        <ConfirmationDialog
          message="Are you sure you want to delete this conversation? This action cannot be undone."
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
};

export default ChatSidebar;