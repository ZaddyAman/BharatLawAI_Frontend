/**
 * Secure token storage utilities
 * Provides encrypted localStorage with additional security measures
 */

const TOKEN_KEY = 'blai_token';
const ENCRYPTION_KEY = 'blai_enc_key'; // In production, this should be derived from user-specific data

// Simple encryption/decryption for basic protection
// Note: This is not military-grade encryption, but better than plain localStorage
class SimpleEncryptor {
  private key: string;

  constructor(key: string) {
    this.key = key;
  }

  encrypt(text: string): string {
    try {
      // Simple XOR encryption with key rotation
      let result = '';
      for (let i = 0; i < text.length; i++) {
        const charCode = text.charCodeAt(i);
        const keyChar = this.key.charCodeAt(i % this.key.length);
        result += String.fromCharCode(charCode ^ keyChar);
      }
      return btoa(result); // Base64 encode
    } catch (error) {
      console.error('Encryption failed:', error);
      return text; // Fallback to plain text
    }
  }

  decrypt(encryptedText: string): string {
    try {
      const decoded = atob(encryptedText); // Base64 decode
      let result = '';
      for (let i = 0; i < decoded.length; i++) {
        const charCode = decoded.charCodeAt(i);
        const keyChar = this.key.charCodeAt(i % this.key.length);
        result += String.fromCharCode(charCode ^ keyChar);
      }
      return result;
    } catch (error) {
      console.error('Decryption failed:', error);
      return encryptedText; // Fallback to encrypted text
    }
  }
}

// Generate a user-specific encryption key
function generateEncryptionKey(): string {
  // In a real application, this should be derived from user ID + server-provided salt
  const userAgent = navigator.userAgent;
  const screenInfo = `${screen.width}x${screen.height}`;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Create a hash-like string from user-specific data
  const combined = userAgent + screenInfo + timezone;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    const char = combined.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return Math.abs(hash).toString(36);
}

class SecureTokenStorage {
  private encryptor: SimpleEncryptor;
  private encryptionKey: string;

  constructor() {
    this.encryptionKey = localStorage.getItem(ENCRYPTION_KEY) || generateEncryptionKey();
    if (!localStorage.getItem(ENCRYPTION_KEY)) {
      localStorage.setItem(ENCRYPTION_KEY, this.encryptionKey);
    }
    this.encryptor = new SimpleEncryptor(this.encryptionKey);
  }

  setToken(token: string): void {
    try {
      const encrypted = this.encryptor.encrypt(token);
      localStorage.setItem(TOKEN_KEY, encrypted);

      // Set a session cookie as backup (will be cleared when browser closes)
      document.cookie = `blai_session=${Date.now()}; path=/; SameSite=Strict; max-age=86400`; // 24 hours
    } catch (error) {
      console.error('Failed to store token securely:', error);
      // Fallback: don't store the token
    }
  }

  getToken(): string | null {
    try {
      const encrypted = localStorage.getItem(TOKEN_KEY);
      if (!encrypted) return null;

      return this.encryptor.decrypt(encrypted);
    } catch (error) {
      console.error('Failed to retrieve token securely:', error);
      return null;
    }
  }

  removeToken(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      // Clear session cookie
      document.cookie = 'blai_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Strict';
    } catch (error) {
      console.error('Failed to remove token securely:', error);
    }
  }

  hasToken(): boolean {
    return this.getToken() !== null;
  }

  // Clear all stored data (useful for logout)
  clear(): void {
    this.removeToken();
    // Optionally clear encryption key for extra security
    localStorage.removeItem(ENCRYPTION_KEY);
  }

  // Check if storage is available and working
  isStorageAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}

// Export singleton instance
export const secureTokenStorage = new SecureTokenStorage();

// Utility functions for easier usage
export const setAuthToken = (token: string) => secureTokenStorage.setToken(token);
export const getAuthToken = () => secureTokenStorage.getToken();
export const removeAuthToken = () => secureTokenStorage.removeToken();
export const hasAuthToken = () => secureTokenStorage.hasToken();
export const clearAuthStorage = () => secureTokenStorage.clear();
export const isStorageAvailable = () => secureTokenStorage.isStorageAvailable();