import { useAuth } from "@/contexts/AuthContext";
import { newsService, NewsArticle } from "@/services/newsService";
import { useQuery } from "@tanstack/react-query";
import { useRouter, Stack } from "expo-router";
import { LogOut, RefreshCw, Bookmark } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: news,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["news"],
    // Request a large limit to ensure we fetch all available articles from backend
    queryFn: async () => await newsService.getAllNews(undefined, 1000),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleArticlePress = (article: NewsArticle) => {
    console.log("Navigating to article:", article.id);
    router.push(`/(app)/news/${article.id}` as never);
  };

  const renderArticle = ({ item }: { item: NewsArticle }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleArticlePress(item)}
      activeOpacity={0.7}
    >
      <Image
        source={{ uri: item.image }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.cardContent}>
        <Text style={styles.source}>{item.source}</Text>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.date}>
          {new Date(item.publishedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (isLoading && !news) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen
          options={{
            title: "NewsPulse",
            headerRight: () => (
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.headerButton}
              >
                <LogOut size={24} color="#fff" />
              </TouchableOpacity>
            ),
          }}
        />
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={styles.loadingText}>Loading news...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Stack.Screen
          options={{
            title: "NewsPulse",
            headerRight: () => (
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.headerButton}
              >
                <LogOut size={24} color="#fff" />
              </TouchableOpacity>
            ),
          }}
        />
        <Text style={styles.errorText}>Failed to load news</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <RefreshCw size={20} color="#fff" />
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: "NewsPulse",
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <TouchableOpacity
                onPress={() => router.push("/(app)/bookmarks" as never)}
                style={styles.headerButton}
              >
                <Bookmark size={22} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogout}
                style={styles.headerButton}
              >
                <LogOut size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <FlatList
        data={news}
        renderItem={renderArticle}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#667eea"
            colors={["#667eea"]}
          />
        }
        ListHeaderComponent={
          user ? (
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome, {user.name}!</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No news articles available</Text>
          </View>
        }
      />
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
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  welcomeContainer: {
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#333",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 200,
    backgroundColor: "#e0e0e0",
  },
  cardContent: {
    padding: 16,
  },
  source: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: "#667eea",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#333",
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 8,
  },
  date: {
    fontSize: 12,
    color: "#999",
  },
  headerButton: {
    marginRight: 16,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorText: {
    fontSize: 16,
    color: "#e53e3e",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#667eea",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
});
