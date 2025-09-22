import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const getAuthHeaders = () => {
  const token = localStorage.getItem('access_token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

export const sendFeedback = async (messageId: number, rating: 'helpful' | 'not_helpful', comment?: string) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/feedback`,
      { message_id: messageId, rating, comment },
      {
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('🚨 Error sending feedback:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};