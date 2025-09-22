// Re-export all interfaces and functions from organized modules
// This maintains backward compatibility while improving code organization

// Chat related exports
export type { ChatResponse, StreamStartResponse } from './chat';
export {
  chatWithAI,
  cancelChat,
  startStreamChat,
  chatWithAISignedStreaming,
  chatWithAIStreaming
} from './chat';

// Conversation related exports
export type { Message, Conversation } from './conversations';
export {
  getConversations,
  getMessagesForConversation,
  deleteConversation
} from './conversations';

// User/Auth related exports
export type { User } from './auth';
export {
  updateUserProfile,
  getUserStats,
  uploadProfilePhoto,
  forgotPassword,
  resetPassword,
  changePassword,
  downloadUserData,
  deleteAccount
} from './auth';

// Feedback related exports
export { sendFeedback } from './feedback';