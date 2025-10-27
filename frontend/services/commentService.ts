import api from './api';

export interface Comment {
  _id: string;
  articleId: string;
  username: string;
  message: string;
  createdAt: string;
}

export interface CommentResponse {
  success: boolean;
  comments?: Comment[];
  comment?: Comment;
  message?: string;
}

export const commentService = {
  /**
   * Get all comments for a specific article
   */
  getCommentsByArticleId: async (articleId: string): Promise<Comment[]> => {
    const response = await api.get<CommentResponse>(`/comments/${articleId}`);
    return response.data.comments || [];
  },

  /**
   * Add a new comment to an article
   */
  addComment: async (
    articleId: string,
    username: string,
    message: string
  ): Promise<Comment> => {
    const response = await api.post<CommentResponse>(`/comments/${articleId}`, {
      username,
      message,
    });
    if (response.data.comment) {
      return response.data.comment;
    }
    throw new Error('Failed to add comment');
  },
};
