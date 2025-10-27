import api from './api';

export interface Tag {
  _id: string;
  articleId: string;
  tagName: string;
  createdAt: string;
}

export interface TagResponse {
  success: boolean;
  tags?: Tag[];
  tag?: Tag;
  message?: string;
}

export const tagService = {
  /**
   * Get all tags for a specific article
   */
  getTagsByArticleId: async (articleId: string): Promise<Tag[]> => {
    const response = await api.get<TagResponse>(`/tags/${articleId}`);
    return response.data.tags || [];
  },

  /**
   * Add a new tag to an article
   */
  addTag: async (articleId: string, tagName: string): Promise<Tag> => {
    const response = await api.post<TagResponse>(`/tags/${articleId}`, {
      tagName,
    });
    if (response.data.tag) {
      return response.data.tag;
    }
    throw new Error('Failed to add tag');
  },
};
