import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { useFocusEffect } from "expo-router";
import { useSafeRouter } from "@/hooks/useSafeRouter";

const API_BASE = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

interface Case {
  id: number;
  title: string;
  summary: string;
  content: string;
  category_name: string;
  tags: string[];
  created_at: string;
}

interface Category {
  id: number;
  name: string;
  full_path: string;
  level?: number;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();

  const [cases, setCases] = useState<Case[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const fetchCases = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchKeyword) params.append("keyword", searchKeyword);
      if (selectedCategory) params.append("categoryId", String(selectedCategory));
      params.append("limit", "50");

      const response = await fetch(`${API_BASE}/api/v1/cases?${params}`);
      const result = await response.json();
      if (result.data) {
        setCases(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch cases:", error);
    }
  }, [searchKeyword, selectedCategory]);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/v1/categories/flat`);
      const result = await response.json();
      if (result.data) {
        setCategories(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCases();
      fetchCategories();
    }, [fetchCases, fetchCategories])
  );

  const handleSearch = () => {
    fetchCases();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCases();
    setRefreshing(false);
  };

  const handleCategorySelect = (categoryId: number | null) => {
    setSelectedCategory(categoryId);
    setShowFilterModal(false);
    fetchCases();
  };

  const selectedCategoryName = categories.find(
    (c) => c.id === selectedCategory
  )?.full_path;

  const renderCaseItem = ({ item }: { item: Case }) => (
    <TouchableOpacity
      className="bg-white dark:bg-zinc-800 rounded-xl p-4 mb-3 mx-4 shadow-sm border border-zinc-100 dark:border-zinc-700"
      onPress={() => router.push("/case", { id: item.id })}
      activeOpacity={0.7}
    >
      <Text
        className="text-lg font-semibold text-zinc-900 dark:text-white mb-2"
        numberOfLines={2}
      >
        {item.title}
      </Text>
      {item.summary && (
        <Text
          className="text-sm text-zinc-500 dark:text-zinc-400 mb-3"
          numberOfLines={2}
        >
          {item.summary}
        </Text>
      )}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          {item.category_name && (
            <View className="bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-full">
              <Text className="text-xs text-indigo-600 dark:text-indigo-400">
                {item.category_name}
              </Text>
            </View>
          )}
        </View>
        <Text className="text-xs text-zinc-400 dark:text-zinc-500">
          {new Date(item.created_at).toLocaleDateString()}
        </Text>
      </View>
      {item.tags && item.tags.length > 0 && (
        <View className="flex-row flex-wrap gap-1 mt-2">
          {item.tags.slice(0, 3).map((tag, index) => (
            <View
              key={index}
              className="bg-zinc-100 dark:bg-zinc-700 px-2 py-0.5 rounded"
            >
              <Text className="text-xs text-zinc-500 dark:text-zinc-400">
                #{tag}
              </Text>
            </View>
          ))}
          {item.tags.length > 3 && (
            <Text className="text-xs text-zinc-400">
              +{item.tags.length - 3}
            </Text>
          )}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <Screen>
      <View className="flex-1 bg-zinc-50 dark:bg-zinc-900">
        {/* Header */}
        <View
          className="bg-white dark:bg-zinc-800 px-4 pt-2 pb-4 border-b border-zinc-100 dark:border-zinc-700"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-2xl font-bold text-zinc-900 dark:text-white">
              案例全库
            </Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                className="bg-zinc-100 dark:bg-zinc-700 p-2 rounded-full"
                onPress={handleRefresh}
              >
                <Text className="text-zinc-600 dark:text-zinc-300 text-lg">
                  ↻
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-indigo-500 px-4 py-2 rounded-full"
                onPress={() => router.push("/add")}
              >
                <Text className="text-white font-medium">+ 新增</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <View className="flex-row gap-2">
            <View className="flex-1 flex-row items-center bg-zinc-100 dark:bg-zinc-700 rounded-xl px-3">
              <Text className="text-zinc-400 mr-2">S</Text>
              <TextInput
                className="flex-1 py-3 text-zinc-900 dark:text-white"
                placeholder="搜索标题、内容、标签..."
                placeholderTextColor="#a1a1aa"
                value={searchKeyword}
                onChangeText={setSearchKeyword}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
            </View>
            <TouchableOpacity
              className="bg-zinc-100 dark:bg-zinc-700 px-4 rounded-xl items-center justify-center"
              onPress={() => setShowFilterModal(true)}
            >
              <Text className="text-zinc-600 dark:text-zinc-300 text-lg">
                {selectedCategory ? "V" : "="}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Active Filter */}
          {selectedCategory && (
            <View className="flex-row items-center mt-2">
              <View className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full flex-row items-center gap-1">
                <Text className="text-xs text-indigo-600 dark:text-indigo-400">
                  {selectedCategoryName}
                </Text>
                <TouchableOpacity onPress={() => handleCategorySelect(null)}>
                  <Text className="text-indigo-600 dark:text-indigo-400 ml-1">
                    x
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Case List */}
        <FlatList
          data={cases}
          renderItem={renderCaseItem}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingVertical: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#6366f1"
            />
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-zinc-400 text-base">
                {loading ? "加载中..." : "暂无案例"}
              </Text>
            </View>
          }
        />

        {/* Category Filter Modal */}
        <Modal
          visible={showFilterModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowFilterModal(false)}
        >
          <TouchableOpacity
            className="flex-1 bg-black/50"
            activeOpacity={1}
            onPress={() => setShowFilterModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              className="flex-1 justify-end"
            >
              <TouchableOpacity activeOpacity={1}>
                <View className="bg-white dark:bg-zinc-800 rounded-t-3xl p-6 max-h-[70%]">
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-lg font-semibold text-zinc-900 dark:text-white">
                      选择分类
                    </Text>
                    <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                      <Text className="text-zinc-500">关闭</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView style={{ maxHeight: 400 }}>
                    <TouchableOpacity
                      className={`py-3 px-4 rounded-lg mb-2 ${
                        selectedCategory === null
                          ? "bg-indigo-500"
                          : "bg-zinc-100 dark:bg-zinc-700"
                      }`}
                      onPress={() => handleCategorySelect(null)}
                    >
                      <Text
                        className={`${
                          selectedCategory === null
                            ? "text-white"
                            : "text-zinc-900 dark:text-white"
                        }`}
                      >
                        全部案例
                      </Text>
                    </TouchableOpacity>
                    {categories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        className={`py-3 px-4 rounded-lg mb-2 ${
                          selectedCategory === category.id
                            ? "bg-indigo-500"
                            : "bg-zinc-100 dark:bg-zinc-700"
                        }`}
                        onPress={() => handleCategorySelect(category.id)}
                      >
                        <Text
                          className={`${
                            selectedCategory === category.id
                              ? "text-white"
                              : "text-zinc-900 dark:text-white"
                          }`}
                        >
                          {category.full_path}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </TouchableOpacity>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Modal>
      </View>
    </Screen>
  );
}
