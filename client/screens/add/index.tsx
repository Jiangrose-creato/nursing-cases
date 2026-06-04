import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { useSafeRouter, useSafeSearchParams } from "@/hooks/useSafeRouter";
import Toast from "react-native-toast-message";

const API_BASE = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

interface Category {
  id: number;
  name: string;
  full_path: string;
}

export default function AddCaseScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  const params = useSafeSearchParams<{ id?: number }>();
  const isEdit = !!params.id;

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  const fetchCaseData = useCallback(async () => {
    if (!params.id) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/v1/cases/${params.id}`);
      const result = await response.json();
      if (result.data) {
        const data = result.data;
        setTitle(data.title);
        setSummary(data.summary || "");
        setContent(data.content);
        setTags((data.tags || []).join(", "));
        setCategoryId(data.category_id);
      }
    } catch (error) {
      console.error("Failed to fetch case:", error);
      Toast.show({ type: "error", text1: "加载失败" });
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchCategories();
    if (isEdit) {
      fetchCaseData();
    }
  }, [fetchCategories, fetchCaseData, isEdit]);

  const handleSubmit = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert("提示", "请输入案例标题");
      return;
    }
    if (!content.trim()) {
      Alert.alert("提示", "请输入案例内容");
      return;
    }

    const tagsArray = tags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t);

    const payload = {
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      categoryId,
      tags: tagsArray,
    };

    try {
      setSubmitting(true);
      let response;

      if (isEdit) {
        response = await fetch(`${API_BASE}/api/v1/cases/${params.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        response = await fetch(`${API_BASE}/api/v1/cases`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (response.ok) {
        Toast.show({
          type: "success",
          text1: isEdit ? "更新成功" : "创建成功",
        });
        router.back();
      } else {
        const error = await response.json();
        Toast.show({ type: "error", text1: error.message || "操作失败" });
      }
    } catch (error) {
      console.error("Failed to submit:", error);
      Toast.show({ type: "error", text1: "网络错误" });
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  if (loading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center bg-zinc-50 dark:bg-zinc-900">
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1 bg-zinc-50 dark:bg-zinc-900"
      >
        {/* Header */}
        <View
          className="bg-white dark:bg-zinc-800 px-4 pt-2 pb-4 border-b border-zinc-100 dark:border-zinc-700"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="flex-row items-center justify-between mb-4">
            <TouchableOpacity
              className="w-10 h-10 items-center justify-center"
              onPress={() => router.back()}
            >
              <Text className="text-2xl text-zinc-600 dark:text-zinc-300">
                ←
              </Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-zinc-900 dark:text-white">
              {isEdit ? "编辑案例" : "新增案例"}
            </Text>
            <TouchableOpacity
              className="bg-indigo-500 px-4 py-2 rounded-full"
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text className="text-white font-medium">
                {submitting ? "保存中..." : "保存"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Title */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              标题 *
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
              placeholder="请输入案例标题"
              placeholderTextColor="#a1a1aa"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Category */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              分类
            </Text>
            <TouchableOpacity
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3 border border-zinc-200 dark:border-zinc-700"
              onPress={() => setShowCategoryPicker(true)}
            >
              <Text
                className={
                  selectedCategory
                    ? "text-zinc-900 dark:text-white"
                    : "text-zinc-400"
                }
              >
                {selectedCategory?.full_path || "选择分类（可选）"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Summary */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              摘要
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 h-24"
              placeholder="请输入案例摘要（可选）"
              placeholderTextColor="#a1a1aa"
              value={summary}
              onChangeText={setSummary}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Content */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              正文 *
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 h-48"
              placeholder="请输入案例详细内容"
              placeholderTextColor="#a1a1aa"
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Tags */}
          <View className="mb-8">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              标签
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
              placeholder="多个标签用逗号分隔，如：劳动,合同,纠纷"
              placeholderTextColor="#a1a1aa"
              value={tags}
              onChangeText={setTags}
            />
            <Text className="text-xs text-zinc-400 mt-1">
              多个标签用逗号分隔
            </Text>
          </View>
        </ScrollView>

        {/* Category Picker Modal */}
        {showCategoryPicker && (
          <View className="absolute inset-0 bg-black/50 justify-end">
            <TouchableOpacity
              className="flex-1"
              activeOpacity={1}
              onPress={() => setShowCategoryPicker(false)}
            />
            <View className="bg-white dark:bg-zinc-800 rounded-t-3xl max-h-screen/2">
              <View className="p-4 border-b border-zinc-100 dark:border-zinc-700">
                <Text className="text-lg font-semibold text-zinc-900 dark:text-white">
                  选择分类
                </Text>
              </View>
              <ScrollView className="max-h-80">
                <TouchableOpacity
                  className="p-4 border-b border-zinc-50 dark:border-zinc-700"
                  onPress={() => {
                    setCategoryId(null);
                    setShowCategoryPicker(false);
                  }}
                >
                  <Text className="text-zinc-900 dark:text-white">无分类</Text>
                </TouchableOpacity>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    className="p-4 border-b border-zinc-50 dark:border-zinc-700"
                    onPress={() => {
                      setCategoryId(category.id);
                      setShowCategoryPicker(false);
                    }}
                  >
                    <Text
                      className={`text-zinc-900 dark:text-white ${
                        category.full_path.includes(">")
                          ? "ml-4 text-zinc-500"
                          : ""
                      }`}
                    >
                      {category.full_path}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </Screen>
  );
}
