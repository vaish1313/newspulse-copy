import api from "./api";

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  image: string;
  publishedAt: string;
  content: string;
  source: string;
  author?: string;
  category?: {
    _id: string;
    name: string;
  };
}

export const newsService = {
  /**
   * Get all news articles
   * @param category - Optional category filter
   */
  getAllNews: async (
    category?: string,
    limit: number = 100
  ): Promise<NewsArticle[]> => {
    const params: any = {};
    if (category) params.category = category;
    // include optional limit so backend can honor it (use large default to fetch many)
    if (limit && Number.isInteger(limit) && limit > 0) params.limit = limit;

    const response = await api.get<NewsArticle[]>("/articles", { params });

    // Helper to remove noise like "[+123 chars]" and strip HTML tags
    const sanitize = (text: any) => {
      if (!text) return "";
      let s = String(text);
      // remove common truncation markers like [+123 chars], [+ 123 chars], [123 chars], (+123 chars)
      s = s.replace(/\[?\+?\d+\s*chars\]?/gi, "");
      s = s.replace(/\(\+?\d+\s*chars\)/gi, "");
      // remove ellipsis markers like ...123chars or …[+123]
      s = s.replace(/\.{2,}\+?\d+\s*chars/gi, "");
      s = s.replace(/…\+?\d+/gi, "");
      // strip HTML tags if any
      s = s.replace(/<[^>]*>/g, "");
      return s.trim();
    };

    // Map backend field names to frontend expected names
    return response.data.map((article: any) => ({
      id: article._id,
      title: sanitize(article.title),
      description: sanitize(article.description || ""),
      url: article.url,
      image: article.imageUrl || "https://via.placeholder.com/400x200",
      publishedAt: article.publishedAt,
      content: sanitize(article.content || article.description || ""),
      source: sanitize(article.source || "Unknown"),
      author: article.author,
      category: article.category,
    }));
  },

  /**
   * Get single news article by ID
   */
  getNewsById: async (id: string): Promise<NewsArticle> => {
    const response = await api.get<any>(`/articles/${id}`);
    const article = response.data;

    const sanitize = (text: any) => {
      if (!text) return "";
      let s = String(text);
      s = s.replace(/\[?\+?\d+\s*chars\]?/gi, "");
      s = s.replace(/\(\+?\d+\s*chars\)/gi, "");
      s = s.replace(/\.{2,}\+?\d+\s*chars/gi, "");
      s = s.replace(/…\+?\d+/gi, "");
      s = s.replace(/<[^>]*>/g, "");
      return s.trim();
    };

    // Map backend field names to frontend expected names
    return {
      id: article._id,
      title: sanitize(article.title),
      description: sanitize(article.description || ""),
      url: article.url,
      image: article.imageUrl || "https://via.placeholder.com/400x200",
      publishedAt: article.publishedAt,
      content: sanitize(article.content || article.description || ""),
      source: sanitize(article.source || "Unknown"),
      author: article.author,
      category: article.category,
    };
  },
};
