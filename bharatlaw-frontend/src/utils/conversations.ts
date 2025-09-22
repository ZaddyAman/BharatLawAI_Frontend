import axios from 'axios';
import { getAuthToken } from './secureStorage';

export interface Message {
  id: number;
  conversation_id: number;
  type: 'user' | 'assistant';
  content: string;
  source?: 'vector_db' | 'fallback_llm' | 'cancelled' | 'vector_db_langchain' | 'intent_classifier' | 'error_langchain' | 'error';
  timestamp: string;
}

export interface Conversation {
  id: number;
  title: string;
  owner_id: number;
  created_at: string;
  updated_at?: string;
  messages: Message[];
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const getAuthHeaders = () => {
  const token = getAuthToken();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

export const getConversations = async (): Promise<Conversation[]> => {
  try {
    const response = await axios.get<Conversation[]>(`${API_BASE_URL}/conversations`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error fetching conversations:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const getMessagesForConversation = async (conversationId: number): Promise<Message[]> => {
  try {
    const response = await axios.get<Message[]>(`${API_BASE_URL}/conversations/${conversationId}/messages`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error(`🚨 Error fetching messages for conversation ${conversationId}:`, error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const deleteConversation = async (conversationId: number): Promise<void> => {
  try {
    await axios.delete(`${API_BASE_URL}/conversations/${conversationId}`, {
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error(`🚨 Error deleting conversation ${conversationId}:`, error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};