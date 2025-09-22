import { useState, useEffect } from 'react';

interface BookmarkItem {
  id: string;
  title: string;
  type: 'act' | 'judgment' | 'section';
  documentId: string;
  documentTitle: string;
  sectionId?: string;
  sectionTitle?: string;
  url: string;
  timestamp: number;
  notes?: string;
}

export const useBookmarks = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load bookmarks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('legal_library_bookmarks');
      if (stored) {
        const parsedBookmarks = JSON.parse(stored);
        setBookmarks(parsedBookmarks);
      }
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save bookmarks to localStorage whenever bookmarks change
  useEffect(() => {
    try {
      localStorage.setItem('legal_library_bookmarks', JSON.stringify(bookmarks));
    } catch (error) {
      console.error('Error saving bookmarks:', error);
    }
  }, [bookmarks]);

  const addBookmark = (item: Omit<BookmarkItem, 'timestamp'>) => {
    const newBookmark: BookmarkItem = {
      ...item,
      timestamp: Date.now()
    };

    setBookmarks(prev => {
      // Remove existing bookmark with same ID if it exists
      const filtered = prev.filter(b => b.id !== item.id);
      return [newBookmark, ...filtered];
    });

    return newBookmark;
  };

  const removeBookmark = (bookmarkId: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
  };

  const isBookmarked = (itemId: string) => {
    return bookmarks.some(b => b.id === itemId);
  };

  const getBookmarksByType = (type: 'act' | 'judgment' | 'section') => {
    return bookmarks.filter(b => b.type === type);
  };

  const getBookmarksByDocument = (documentId: string) => {
    return bookmarks.filter(b => b.documentId === documentId);
  };

  const updateBookmarkNotes = (bookmarkId: string, notes: string) => {
    setBookmarks(prev =>
      prev.map(b =>
        b.id === bookmarkId ? { ...b, notes } : b
      )
    );
  };

  const exportBookmarks = () => {
    const dataStr = JSON.stringify(bookmarks, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `legal-bookmarks-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importBookmarks = (file: File) => {
    return new Promise<void>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedBookmarks = JSON.parse(e.target?.result as string);
          if (Array.isArray(importedBookmarks)) {
            setBookmarks(prev => {
              // Merge imported bookmarks with existing ones, avoiding duplicates
              const existingIds = new Set(prev.map(b => b.id));
              const newBookmarks = importedBookmarks.filter(b => !existingIds.has(b.id));
              return [...prev, ...newBookmarks];
            });
            resolve();
          } else {
            reject(new Error('Invalid bookmark file format'));
          }
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  return {
    bookmarks,
    isLoading,
    addBookmark,
    removeBookmark,
    isBookmarked,
    getBookmarksByType,
    getBookmarksByDocument,
    updateBookmarkNotes,
    exportBookmarks,
    importBookmarks
  };
};