import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getConversations, getMessagesForConversation, deleteConversation, type Conversation, type Message } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import ChatMessage from '../components/ChatMessage';
import ConfirmationDialog from '../components/ConfirmationDialog';
import { History as HistoryIcon, MessageCircle, Trash2, RefreshCw } from 'lucide-react';

const ChatHistoryPage: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [conversationToDeleteId, setConversationToDeleteId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login'); // Redirect to login if not authenticated
      return;
    }

    const fetchConversations = async () => {
      if (!user) return; // Ensure user is loaded
      setLoadingConversations(true);
      setError(null);
      try {
        const fetchedConversations = await getConversations();
        setConversations(fetchedConversations);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch conversations.');
      } finally {
        setLoadingConversations(false);
      }
    };

    fetchConversations();
  }, [user, authLoading, navigate]);

  const handleSelectConversation = async (conv: Conversation) => {
    setSelectedConversation(conv);
    setLoadingMessages(true);
    setError(null);
    try {
      const fetchedMessages = await getMessagesForConversation(conv.id);
      setMessages(fetchedMessages);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch messages for this conversation.');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleContinueConversation = () => {
    if (selectedConversation) {
      navigate('/chat', { state: { conversationId: selectedConversation.id } });
    }
  };

  const handleDeleteConversation = async (e: React.MouseEvent, convId: number) => {
    e.stopPropagation();
    setConversationToDeleteId(convId);
    setShowConfirmDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (conversationToDeleteId === null) return;

    console.log('Deleting conversation:', conversationToDeleteId);

    try {
      await deleteConversation(conversationToDeleteId);
      console.log('Conversation deleted successfully');

      // Refresh conversations list
      const fetchedConversations = await getConversations();
      setConversations(fetchedConversations);

      // Clear selection if deleted conversation was selected
      if (selectedConversation?.id === conversationToDeleteId) {
        setSelectedConversation(null);
        setMessages([]);
      }

      setError(null);
    } catch (err: any) {
      console.error('Delete conversation error:', err);
      setError(err.message || 'Failed to delete conversation.');
    } finally {
      setShowConfirmDialog(false);
      setConversationToDeleteId(null);
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
    setConversationToDeleteId(null);
  };

  const handleRefreshConversations = async () => {
    setLoadingConversations(true);
    setError(null);
    try {
      const fetchedConversations = await getConversations();
      setConversations(fetchedConversations);
    } catch (err: any) {
      setError(err.message || 'Failed to refresh conversations.');
    } finally {
      setLoadingConversations(false);
    }
  };

  if (authLoading || !user) {
    return <div className="text-center text-white text-xl mt-10">Loading user data...</div>;
  }

  return (
    <div className="flex h-full bg-gray-900 text-white">
      {/* Left Panel: Conversation List */}
      <div className="w-1/4 p-4 border-r border-gray-700 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold flex items-center space-x-2">
            <HistoryIcon className="w-6 h-6" />
            <span>Your Conversations</span>
          </h2>
          <button
            onClick={handleRefreshConversations}
            disabled={loadingConversations}
            className="p-2 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            title="Refresh Conversations"
          >
            <RefreshCw className={`w-5 h-5 ${loadingConversations ? 'animate-spin' : ''}`} />
          </button>
        </div>
        {loadingConversations ? (
          <div className="text-center text-gray-400">Loading conversations...</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : conversations.length === 0 ? (
          <div className="text-center text-gray-400">No conversations yet. Start a new chat!</div>
        ) : (
          <ul className="space-y-2">
            {conversations.map((conv) => (
              <li
                key={conv.id}
                className={`p-3 rounded-lg cursor-pointer transition-colors duration-200 group
                  ${selectedConversation?.id === conv.id ? 'bg-blue-700' : 'bg-gray-800 hover:bg-gray-700'}`}
                onClick={() => handleSelectConversation(conv)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{conv.title || `Conversation ${conv.id}`}</h3>
                    <p className="text-sm text-gray-400">{new Date(conv.created_at).toLocaleDateString()}</p>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(e, conv.id)}
                    className="flex-shrink-0 p-2.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/40 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 border border-red-500/30"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right Panel: Messages Display */}
      <div className="w-3/4 p-4 overflow-y-auto">
        {selectedConversation ? (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-700">
              <h2 className="text-3xl font-bold">{selectedConversation.title || `Conversation ${selectedConversation.id}`}</h2>
              <button
                onClick={handleContinueConversation}
                className="px-4 py-2 bg-green-600 rounded-md hover:bg-green-700 flex items-center space-x-2"
              >
                <MessageCircle className="w-5 h-5" />
                <span>Continue Chat</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-6">
              {loadingMessages ? (
                <div className="text-center text-gray-400 text-xl mt-10">Loading messages...</div>
              ) : error ? (
                <div className="text-center text-red-500 text-xl mt-10">{error}</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-gray-400 text-xl mt-10">No messages in this conversation.</div>
              ) : (
                messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    message={{
                      id: message.id.toString(), // Convert number to string for ChatMessage prop
                      type: message.type,
                      content: message.content,
                      source: message.source,
                      timestamp: new Date(message.timestamp),
                    }}
                    onRegenerate={() => { /* Regeneration not directly supported here */ }}
                    onFeedback={() => { /* Feedback not directly supported here */ }}
                    isLoading={false}
                    isStreaming={false}
                    streamingText=''
                  />
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-400 text-xl mt-10">
            Select a conversation from the left to view its history.
          </div>
        )}
      </div>

      {/* Confirmation Dialog for Delete */}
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

export default ChatHistoryPage;
