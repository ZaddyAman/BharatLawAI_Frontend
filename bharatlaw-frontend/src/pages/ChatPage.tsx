import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ChatSidebar from '../components/ChatSidebar';
import ChatPanel from '../components/ChatPanel';
import { useAuth } from '../context/AuthContext';
import { ResizablePanel } from '../components/ResizablePanel';
import type { Conversation } from '../utils/api';

const ChatPage: React.FC = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Get conversationId from state if navigating from "Continue Chat"
  const initialConversationId = (location.state as { conversationId?: number })?.conversationId;

  const [activeConversationId, setActiveConversationId] = useState<number | undefined>(initialConversationId);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768); // State for sidebar visibility - default closed on mobile/tablet, open on tablet+

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768 && isSidebarOpen) {
        setIsSidebarOpen(false); // Auto-close sidebar on mobile screens
      } else if (window.innerWidth >= 768 && !isSidebarOpen) {
        setIsSidebarOpen(true); // Auto-open sidebar on tablet+ screens
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const handleSelectConversation = (conversation: Conversation) => {
    setActiveConversationId(conversation.id);
    if (!isSidebarOpen) {
      setIsSidebarOpen(true); // Open sidebar when a conversation is selected
    }
    navigate('/chat', { replace: true, state: {} });
  };

  const handleNewChat = () => {
    setActiveConversationId(undefined);
    if (!isSidebarOpen) {
      setIsSidebarOpen(true); // Open sidebar for a new chat
    }
    navigate('/chat', { replace: true, state: {} });
  };

  const toggleSidebar = () => {
    console.log('Toggling sidebar, current state:', isSidebarOpen);
    setIsSidebarOpen(!isSidebarOpen);
  };



  if (authLoading || !user) {
    return <div className="text-center text-white text-xl mt-10">Loading user data...</div>;
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 overflow-hidden relative">
      {isSidebarOpen ? (
        <ResizablePanel initialWidth={320} minWidth={280} maxWidth={500}>
          <ChatSidebar
            isOpen={isSidebarOpen}
            toggleSidebar={toggleSidebar}
            onSelectConversation={handleSelectConversation}
            onNewChat={handleNewChat}
            activeConversationId={activeConversationId}
            isResizable={true}
          />
        </ResizablePanel>
      ) : (
        <ChatSidebar
          isOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          activeConversationId={activeConversationId}
          isResizable={false}
        />
      )}
      <div className="flex-1 flex flex-col bg-gradient-to-b from-gray-900 to-black relative overflow-hidden min-w-0">
        <ChatPanel
          conversationId={activeConversationId}
          setConversationId={setActiveConversationId}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />
      </div>
    </div>
  );
};

export default ChatPage;