import { bookmarkService, Bookmark } from "@/services/bookmarkService";
import { newsService, NewsArticle } from "@/services/newsService";
import { useQuery } from "@tanstack/react-query";
import { Stack, useRouter } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { RefreshCw } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StyleProp,
  ViewStyle,
  ImageStyle,
  TextStyle,
} from "react-native";

export default function BookmarksScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { user, isAuthenticated } = useAuth();

  const {
    data: bookmarks,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: bookmarkService.getMyBookmarks,
    enabled: !!isAuthenticated, // only fetch when logged in
    retry: false, // surface errors quickly
  });

  const { data: bookmarkedArticles } = useQuery({
    queryKey: ["bookmarkedArticles", bookmarks],
    queryFn: async () => {
      if (!bookmarks) return [];

      const articles = await Promise.all(
        bookmarks.map(async (bookmark) => {
          const a: any = (bookmark as any).article;
          if (!a) return null;

          // If backend returned populated article object, map it directly
          if (typeof a === "object") {
            return {
              id: a._id,
              title: a.title,
              description: a.description || "",
              url: a.url,
              image: a.imageUrl || "https://via.placeholder.com/400x200",
              publishedAt: a.publishedAt,
              content: a.content || a.description || "",
              source: a.source || "Unknown",
              author: a.author,
              category: a.category,
            } as NewsArticle;
          }

          // Otherwise assume it's an id string and fetch it
          try {
            return await newsService.getNewsById(a);
          } catch (err) {
            return null;
          }
        })
      );

      return articles.filter(
        (article): article is NewsArticle => article !== null
      );
    },
    enabled: !!bookmarks && bookmarks.length > 0,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  if (!isAuthenticated) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen options={{ title: "Bookmarks" }} />
        <Text style={styles.errorText}>
          Please login to view your bookmarks.
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { marginTop: 12 }]}
          onPress={() => router.push("/(auth)/login" as never)}
        >
          <Text style={styles.addButtonText}>Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen options={{ title: "Bookmarks" }} />
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  if (error) {
    console.error("Bookmarks error:", error);
    const message =
      error instanceof Error ? error.message : JSON.stringify(error);
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen options={{ title: "Bookmarks" }} />
        <Text style={styles.errorText}>Failed to load bookmarks</Text>
        <Text style={[styles.errorText, { fontSize: 12, marginTop: 8 }]}>
          {message}
        </Text>
        <TouchableOpacity
          style={[styles.addButton, { marginTop: 12 }]}
          onPress={() => refetch()}
        >
          <Text style={styles.addButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: "My Bookmarks" }} />

      {bookmarkedArticles?.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text>No bookmarks yet. Save articles to view them here.</Text>
        </View>
      ) : (
        <FlatList
          data={bookmarkedArticles}
          keyExtractor={(item, index) => item.id || `bookmark-${index}`}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.articleCard}
              onPress={() => router.push(`/news/${item.id}`)}
            >
              {item.image && (
                <Image
                  source={{ uri: item.image }}
                  style={styles.articleImage}
                  resizeMode="cover"
                />
              )}
              <View style={styles.articleContent}>
                <Text style={styles.articleTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.articleSource} numberOfLines={1}>
                  {item.source}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    padding: 20,
  },
  errorText: {
    color: "red",
    marginTop: 10,
  },
  articleCard: {
    backgroundColor: "#fff",
    borderRadius: 8,
    margin: 10,
    overflow: "hidden" as const,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  articleImage: {
    width: "100%",
    height: 180,
  },
  articleContent: {
    padding: 10,
  },
  articleTitle: {
    fontSize: 16,
    fontWeight: "bold" as const,
    marginBottom: 4,
  },
  articleSource: {
    color: "#666",
    fontSize: 12,
  },
  addButton: {
    backgroundColor: "#667eea",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "700" as const,
  },
});
