import api from './api';

export interface Bookmark {
  _id: string;
  user: string;
  article: string;
  createdAt: string;
}

export const bookmarkService = {
  /**
   * Add a bookmark for an article
   */
  addBookmark: async (articleId: string): Promise<Bookmark> => {
    const response = await api.post<Bookmark>(`/bookmarks/${articleId}`);
    return response.data;
  },

  /**
   * Get all bookmarks for the logged-in user
   */
  getMyBookmarks: async (): Promise<Bookmark[]> => {
    const response = await api.get<Bookmark[]>('/bookmarks');
    return response.data;
  },

  /**
   * Remove a bookmark
   */
  removeBookmark: async (articleId: string): Promise<void> => {
    await api.delete(`/bookmarks/${articleId}`);
  },

  /**
   * Check if an article is bookmarked by the current user
   */
  checkBookmark: async (articleId: string): Promise<{ isBookmarked: boolean }> => {
    const response = await api.get<{ isBookmarked: boolean }>(`/bookmarks/check/${articleId}`);
    return response.data;
  },
};
