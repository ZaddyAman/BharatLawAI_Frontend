import axios from 'axios';
import { getAuthToken } from './secureStorage';

export interface ChatResponse {
  answer: string;
  source: 'vector_db' | 'fallback_llm' | 'cancelled' | 'vector_db_langchain' | 'intent_classifier' | 'error_langchain' | 'advanced_rag_pinecone' | 'error_advanced_rag';
  request_id?: string;
  conversation_id?: number;
  confidence?: number;
  search_results_count?: number;
  reasoning_steps?: number;
  legal_domain?: string;
  execution_time?: number;
  intent?: string;
}

export interface StreamStartResponse {
  signed_url: string;
  request_id: string;
  expires_in: number;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const getAuthHeaders = () => {
  const token = getAuthToken();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

export const chatWithAI = async (question: string, conversationId?: number, requestId?: string): Promise<ChatResponse> => {
  try {
    console.log('📡 Making API request to:', `${API_BASE_URL}/chat`);
    console.log('📤 Request payload:', { question, conversation_id: conversationId, request_id: requestId });

    const response = await axios.post<ChatResponse>(
      `${API_BASE_URL}/chat`,
      { question, conversation_id: conversationId, request_id: requestId },
      {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      }
    );

    console.log('📦 API Response data:', response.data);

    if (!response.data.answer) {
      console.error('❌ Invalid response structure (no answer):', response.data);
      throw new Error('Invalid response format: missing answer field');
    }

    return response.data;

  } catch (error) {
    console.error('🚨 Error calling chat API:', error);

    if (axios.isAxiosError(error)) {
      if (error.response) {
        throw new Error(`HTTP error! status: ${error.response.status}, message: ${error.response.data.detail || error.message}`);
      } else if (error.request) {
        throw new Error(`🌐 Network error: Unable to connect to the API server. Ensure backend is running at ${API_BASE_URL} and CORS is allowed.`);
      } else {
        throw new Error(`Error: ${error.message}`);
      }
    }
    throw error;
  }
};

export const cancelChat = async (request_id: string): Promise<{ message: string }> => {
  try {
    console.log('📡 Sending cancellation request for:', request_id);
    const response = await axios.post<{ message: string }>(
      `${API_BASE_URL}/chat/cancel`,
      { request_id },
      {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('🚨 Error sending cancellation request:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

// New streaming API functions using signed URLs

export const startStreamChat = async (question: string, conversationId?: number): Promise<StreamStartResponse> => {
  try {
    console.log('📡 Starting stream chat request');
    const response = await axios.post<StreamStartResponse>(
      `${API_BASE_URL}/chat/start`,
      { question, conversation_id: conversationId },
      {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      }
    );

    console.log('📦 Stream start response:', response.data);
    return response.data;
  } catch (error) {
    console.error('🚨 Error starting stream chat:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

// New streaming function using signed URLs and EventSource
export const chatWithAISignedStreaming = (
  signedUrl: string,
  onChunk?: (chunk: string) => void,
  onComplete?: (response: ChatResponse) => void,
  onError?: (error: Error) => void,
  onCancelled?: () => void,
  onPing?: () => void,
  onSearchComplete?: (data: any) => void,
  onReasoningStep?: (data: any) => void,
  onFinalAnswer?: (data: any) => void
): EventSource => {
  console.log('📡 Starting signed streaming request to:', signedUrl);

  const eventSource = new EventSource(signedUrl);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      console.log('📦 Streaming data received:', data);

      if (data.type === 'chunk' && data.content && onChunk) {
        console.log('📝 Processing chunk:', data.content.substring(0, 50) + '...');
        onChunk(data.content);
      } else if (data.type === 'complete' && onComplete) {
        console.log('✅ Streaming complete, full data:', data);
        console.log('✅ Conversation ID from complete event:', data.conversation_id);
        onComplete({
          answer: data.content || '', // Use content from complete event if available
          source: data.source || 'advanced_rag_pinecone',
          request_id: data.request_id,
          conversation_id: data.conversation_id,
          confidence: data.overall_confidence,
          legal_domain: data.legal_domain,
          execution_time: data.execution_time,
          intent: data.intent
        });
        eventSource.close();
      } else if (data.type === 'cancelled' && onCancelled) {
        console.log('❌ Streaming cancelled');
        onCancelled();
        eventSource.close();
      } else if (data.type === 'ping' && onPing) {
        console.log('💓 Heartbeat received');
        onPing();
      } else if (data.type === 'error' && onError) {
        console.log('🚨 Streaming error:', data.message);
        onError(new Error(data.message || 'Streaming error'));
        eventSource.close();
      } else if (data.type === 'meta') {
        console.log('📋 Meta data received:', data);
      } else if (data.type === 'search_complete' && onSearchComplete) {
        console.log('🔍 Search complete:', data);
        onSearchComplete(data);
      } else if (data.type === 'reasoning_step' && onReasoningStep) {
        console.log('🧠 Reasoning step:', data.step_number, data.content?.substring(0, 50));
        onReasoningStep(data);
      } else if (data.type === 'final_answer' && onFinalAnswer) {
        console.log('🎯 Final answer received:', data);
        onFinalAnswer(data);
        // Also accumulate the final answer content
        if (data.content && onChunk) {
          onChunk(data.content);
        }
      }
    } catch (error) {
      console.error('🚨 Error parsing streaming data:', error);
      if (onError) {
        onError(new Error('Failed to parse streaming response'));
      }
      eventSource.close();
    }
  };

  eventSource.onerror = (error) => {
    console.error('🚨 Streaming connection error:', error);
    if (onError) {
      onError(new Error('Streaming connection failed'));
    }
    eventSource.close();
  };

  return eventSource;
};

// Legacy streaming function (keeping for backward compatibility)
export const chatWithAIStreaming = (
  question: string,
  conversationId?: number,
  onChunk?: (chunk: string) => void,
  onComplete?: (fullResponse: ChatResponse) => void,
  onError?: (error: Error) => void
): EventSource => {
  const token = getAuthToken();
  const params = new URLSearchParams({
    question,
    ...(conversationId && { conversation_id: conversationId.toString() }),
    ...(token && { token }),
  });

  const url = `${API_BASE_URL}/chat/stream?${params.toString()}`;
  console.log('📡 Starting legacy streaming request to:', url);

  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);

      if (data.type === 'chunk' && data.content && onChunk) {
        onChunk(data.content);
      } else if (data.type === 'complete' && onComplete) {
        onComplete({
          answer: data.answer,
          source: data.source,
          request_id: data.request_id,
          conversation_id: data.conversation_id
        });
        eventSource.close();
      }
    } catch (error) {
      console.error('🚨 Error parsing streaming data:', error);
      if (onError) {
        onError(new Error('Failed to parse streaming response'));
      }
      eventSource.close();
    }
  };

  eventSource.onerror = (error) => {
    console.error('🚨 Streaming connection error:', error);
    if (onError) {
      onError(new Error('Streaming connection failed'));
    }
    eventSource.close();
  };

  return eventSource;
};