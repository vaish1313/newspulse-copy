import { newsService, NewsArticle } from "@/services/newsService";
import { bookmarkService } from "@/services/bookmarkService";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams, router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type RootStackParamList = {
  [key: string]: any; // Add your screen params here if needed
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import {
  Calendar,
  User,
  Bookmark,
  BookmarkPlus,
  ArrowLeft,
} from "lucide-react-native";
import { useEffect, useLayoutEffect, useState } from "react";
import { commentService } from "@/services/commentService";
import { tagService } from "@/services/tagService";
import { useNavigation } from "@react-navigation/native";

export default function NewsDetailScreen() {
  // ✅ Safer way to handle route params
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const navigation = useNavigation<NavigationProp>();
  const { user, token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  // Comments and tags
  const { data: comments, refetch: refetchComments } = useQuery({
    queryKey: ["comments", id],
    queryFn: async () => {
      if (!id) return [];
      return await commentService.getCommentsByArticleId(id);
    },
    enabled: !!id,
  });

  const { data: tags, refetch: refetchTags } = useQuery({
    queryKey: ["tags", id],
    queryFn: async () => {
      if (!id) return [];
      return await tagService.getTagsByArticleId(id);
    },
    enabled: !!id,
  });

  const [newCommentUsername, setNewCommentUsername] = useState("");
  const [newCommentMessage, setNewCommentMessage] = useState("");
  const [newTagName, setNewTagName] = useState("");

  const addCommentMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await commentService.addComment(
        id,
        newCommentUsername || (user?.name ?? "Anonymous"),
        newCommentMessage
      );
    },
    // Optimistic add: push the comment into the cache immediately
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["comments", id] });
      const previous =
        queryClient.getQueryData<any[] | undefined>(["comments", id]) || [];
      const temp = {
        _id: `temp-${Date.now()}`,
        username: newCommentUsername || (user?.name ?? "Anonymous"),
        message: newCommentMessage,
        createdAt: new Date().toISOString(),
      } as any;
      queryClient.setQueryData(["comments", id], [temp, ...previous]);
      return { previous };
    },
    onError: (err: Error, _vars, context: any) => {
      console.error("Add comment failed:", err);
      // rollback
      if (context?.previous) {
        queryClient.setQueryData(["comments", id], context.previous);
      }
      Alert.alert("Error", "Failed to add comment.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
      refetchComments();
      setNewCommentMessage("");
      setNewCommentUsername("");
    },
  });

  const addTagMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await tagService.addTag(id, newTagName);
    },
    onSuccess: () => {
      setNewTagName("");
      queryClient.invalidateQueries({ queryKey: ["tags", id] });
      refetchTags();
    },
    onError: (err: Error) => {
      console.error("Add tag failed:", err);
      Alert.alert("Error", "Failed to add tag.");
    },
  });

  // ✅ Fetch article by ID
  const {
    data: article,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["news", id],
    queryFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await newsService.getNewsById(id);
    },
    enabled: !!id,
  });

  // ✅ Fetch bookmark status (only if logged in)
  const { data: bookmarkStatus, refetch: refetchBookmark } = useQuery({
    queryKey: ["bookmark-status", id],
    queryFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await bookmarkService.checkBookmark(id);
    },
    enabled: !!id && !!token && isAuthenticated,
  });

  // ✅ Add bookmark
  const addMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await bookmarkService.addBookmark(id);
    },
    // Optimistic update: set bookmark-status to true immediately
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["bookmark-status", id] });
      const previous = queryClient.getQueryData(["bookmark-status", id]);
      queryClient.setQueryData(["bookmark-status", id], { isBookmarked: true });
      return { previous };
    },
    onError: (error: Error, _vars, context: any) => {
      console.error("Bookmark error:", error);
      // rollback
      if (context?.previous) {
        queryClient.setQueryData(["bookmark-status", id], context.previous);
      }
      Alert.alert("Error", "Failed to add bookmark. Please try again.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmark-status", id] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });

  // ✅ Remove bookmark
  const removeMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error("Missing article ID");
      return await bookmarkService.removeBookmark(id);
    },
    // Optimistic update to unset bookmark immediately
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["bookmark-status", id] });
      const previous = queryClient.getQueryData(["bookmark-status", id]);
      queryClient.setQueryData(["bookmark-status", id], {
        isBookmarked: false,
      });
      return { previous };
    },
    onError: (error: Error, _vars, context: any) => {
      console.error("Bookmark error:", error);
      if (context?.previous) {
        queryClient.setQueryData(["bookmark-status", id], context.previous);
      }
      Alert.alert("Error", "Failed to remove bookmark. Please try again.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmark-status", id] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });

  const isMutating = addMutation.isPending || removeMutation.isPending;

  // ✅ Handle toggle logic
  const toggleBookmark = () => {
    if (!isAuthenticated) {
      router.push("/(auth)/login");
      return;
    }

    if (bookmarkStatus?.isBookmarked) {
      removeMutation.mutate();
    } else {
      addMutation.mutate();
    }
  };

  // ✅ Cleanup stale bookmark queries if user logs out
  useEffect(() => {
    if (!isAuthenticated && id) {
      queryClient.removeQueries({ queryKey: ["bookmark-status", id] });
    }
  }, [isAuthenticated, id]);

  // Set screen options
  // Configure header options
  useLayoutEffect(() => {
    const headerOptions = {
      headerTitle: "",
      headerTransparent: true,
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
      ),
      headerRight: () => (
        <TouchableOpacity
          onPress={toggleBookmark}
          style={styles.bookmarkButton}
          disabled={isMutating}
        >
          {bookmarkStatus?.isBookmarked ? (
            <Bookmark size={24} color="#667eea" fill="#667eea" />
          ) : (
            <BookmarkPlus size={24} color="#667eea" />
          )}
        </TouchableOpacity>
      ),
    };

    // @ts-ignore - expo-router types are not fully compatible
    navigation.setOptions(headerOptions);
  }, [bookmarkStatus, isMutating, navigation, toggleBookmark]);

  // ✅ Loading state — only wait for the article fetch itself. Don't block rendering while bookmark status resolves.
  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen options={{ title: "Loading..." }} />
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  // ✅ Error handling
  if (error || !article) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen options={{ title: "Error" }} />
        <Text style={styles.errorText}>Failed to load article</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: "",
          headerTransparent: true,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ArrowLeft size={24} color="#000" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={toggleBookmark}
              style={styles.bookmarkButton}
              disabled={isMutating}
            >
              {bookmarkStatus?.isBookmarked ? (
                <Bookmark size={24} color="#667eea" fill="#667eea" />
              ) : (
                <BookmarkPlus size={24} color="#667eea" />
              )}
            </TouchableOpacity>
          ),
        }}
      />
      <ScrollView style={styles.container}>
        <Image
          source={
            article.image
              ? { uri: article.image }
              : require("../../../assets/images/placeholder.png")
          }
          style={styles.headerImage}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.source}>{article.source}</Text>
          <Text style={styles.title}>{article.title}</Text>

          <View style={styles.meta}>
            {article.author && (
              <View style={styles.metaItem}>
                <User size={16} color="#999" />
                <Text style={styles.metaText}>{article.author}</Text>
              </View>
            )}
            <View style={styles.metaItem}>
              <Calendar size={16} color="#999" />
              <Text style={styles.metaText}>
                {new Date(article.publishedAt).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {article.description && (
            <Text style={styles.description}>{article.description}</Text>
          )}

          <Text style={styles.body}>{article.content}</Text>

          {article.url && (
            <View style={styles.footer}>
              <Text style={styles.footerText}>Source: {article.url}</Text>
            </View>
          )}

          {/* Tags section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagList}>
              {tags && tags.length > 0 ? (
                tags.map((t) => (
                  <View key={t._id} style={styles.tag}>
                    <Text style={styles.tagText}>{t.tagName}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.mutedText}>No tags yet.</Text>
              )}
            </View>

            <View style={styles.addRow}>
              <TextInput
                value={newTagName}
                onChangeText={setNewTagName}
                placeholder="Add tag"
                style={styles.input}
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => addTagMutation.mutate()}
                disabled={!newTagName || addTagMutation.isPending}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Comments section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Comments</Text>
            {comments && comments.length > 0 ? (
              comments.map((c) => (
                <View key={c._id} style={styles.comment}>
                  <Text style={styles.commentAuthor}>{c.username}</Text>
                  <Text style={styles.commentBody}>{c.message}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.mutedText}>No comments yet.</Text>
            )}

            <View style={styles.addRowColumn}>
              <TextInput
                value={newCommentUsername}
                onChangeText={setNewCommentUsername}
                placeholder="Your name"
                style={styles.input}
              />
              <TextInput
                value={newCommentMessage}
                onChangeText={setNewCommentMessage}
                placeholder="Write a comment..."
                style={[styles.input, { height: 80 }]}
                multiline
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => addCommentMutation.mutate()}
                disabled={!newCommentMessage || addCommentMutation.isPending}
              >
                <Text style={styles.addButtonText}>Post Comment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  bookmarkButton: {
    padding: 8,
    marginRight: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    // a subtle shadow so the button is visible over images
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  backButton: {
    padding: 8,
    marginLeft: 10,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  headerImage: {
    width: "100%",
    height: 300,
    backgroundColor: "#e0e0e0",
  },
  content: {
    padding: 20,
  },
  source: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
  },
  metaText: {
    marginLeft: 4,
    color: "#666",
  },
  divider: {
    height: 1,
    backgroundColor: "#e0e0e0",
    marginVertical: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  footer: {
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
  },
  footerText: {
    color: "#666",
    fontSize: 14,
  },
  errorText: {
    color: "red",
    marginTop: 16,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    marginBottom: 8,
  },
  tagList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: "#eef2ff",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagText: {
    color: "#667eea",
    fontWeight: "600" as const,
  },
  mutedText: {
    color: "#999",
  },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  addRowColumn: {
    flexDirection: "column",
    gap: 8,
    marginTop: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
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
  comment: {
    marginBottom: 12,
    padding: 10,
    backgroundColor: "#fafafa",
    borderRadius: 8,
  },
  commentAuthor: {
    fontWeight: "700" as const,
    marginBottom: 4,
  },
  commentBody: {
    color: "#333",
  },
});
