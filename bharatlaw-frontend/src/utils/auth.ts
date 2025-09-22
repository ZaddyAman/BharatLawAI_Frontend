import axios from 'axios';
import { getAuthToken } from './secureStorage';

export interface User {
  id: number;
  email: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  phone_number?: string;
  is_active: boolean;
  email_verified: boolean;
  last_login?: string;
  created_at: string;
  updated_at?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const getAuthHeaders = () => {
  const token = getAuthToken();
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

export const forgotPassword = async (email: string): Promise<{ message: string }> => {
  try {
    const response = await axios.post<{ message: string }>(`${API_BASE_URL}/auth/forgot-password`, { email });
    return response.data;
  } catch (error) {
    console.error('🚨 Error sending forgot password request:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const resetPassword = async (token: string, newPassword: string): Promise<{ message: string }> => {
  try {
    const response = await axios.post<{ message: string }>(`${API_BASE_URL}/auth/reset-password`, {
      token,
      new_password: newPassword
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error resetting password:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<{ message: string }> => {
  try {
    const response = await axios.post<{ message: string }>(`${API_BASE_URL}/auth/users/me/change-password`, {
      current_password: currentPassword,
      new_password: newPassword
    }, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error changing password:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const downloadUserData = async (): Promise<void> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/users/me/download-data`, {
      headers: getAuthHeaders(),
      responseType: 'blob', // Important for file download
    });

    // Create a download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'user_data.json');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('🚨 Error downloading user data:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const deleteAccount = async (password: string): Promise<{ message: string }> => {
  try {
    const response = await axios.delete<{ message: string }>(`${API_BASE_URL}/auth/users/me/delete-account`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      data: { password }, // DELETE request with body
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error deleting account:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const updateUserProfile = async (userData: { full_name?: string; bio?: string; phone_number?: string }): Promise<{
  id: number;
  email: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  phone_number?: string;
  is_active: boolean;
  email_verified: boolean;
  last_login?: string;
  created_at: string;
  updated_at?: string;
}> => {
  try {
    const response = await axios.put(`${API_BASE_URL}/auth/users/me/`, userData, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error updating user profile:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const getUserStats = async (): Promise<{
  conversation_count: number;
  message_count: number;
  feedback_count: number;
}> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/auth/users/me/stats`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error fetching user stats:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};

export const uploadProfilePhoto = async (file: File): Promise<{
  id: number;
  email: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  phone_number?: string;
  is_active: boolean;
  email_verified: boolean;
  last_login?: string;
  created_at: string;
  updated_at?: string;
}> => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post(`${API_BASE_URL}/auth/users/me/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...getAuthHeaders(),
      },
    });
    return response.data;
  } catch (error) {
    console.error('🚨 Error uploading profile photo:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.detail || error.message);
    }
    throw error;
  }
};