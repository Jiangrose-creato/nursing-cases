import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { useSafeRouter, useSafeSearchParams } from "@/hooks/useSafeRouter";
import { useFocusEffect } from "expo-router";
import Toast from "react-native-toast-message";

const API_BASE = process.env.EXPO_PUBLIC_BACKEND_BASE_URL;

interface Case {
  id: number;
  title: string;
  summary: string;
  content: string;
  category_name: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export default function CaseDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useSafeRouter();
  const { id } = useSafeSearchParams<{ id: number }>();

  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  const fetchCaseDetail = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/api/v1/cases/${id}`);
      const result = await response.json();
      if (result.data) {
        setCaseData(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch case:", error);
      Toast.show({ type: "error", text1: "加载失败" });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchCaseDetail();
    }, [fetchCaseDetail])
  );

  const handleDelete = () => {
    Alert.alert(
      "确认删除",
      "确定要删除这个案例吗？此操作不可撤销。",
      [
        { text: "取消", style: "cancel" },
        {
          text: "删除",
          style: "destructive",
          onPress: async () => {
            try {
              setDeleting(true);
              const response = await fetch(`${API_BASE}/api/v1/cases/${id}`, {
                method: "DELETE",
              });
              if (response.ok) {
                Toast.show({ type: "success", text1: "删除成功" });
                router.back();
              }
            } catch (error) {
              console.error("Failed to delete:", error);
              Toast.show({ type: "error", text1: "删除失败" });
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center bg-zinc-50 dark:bg-zinc-900">
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      </Screen>
    );
  }

  if (!caseData) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center bg-zinc-50 dark:bg-zinc-900">
          <Text className="text-zinc-500 dark:text-zinc-400">
            案例不存在
          </Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View className="flex-1 bg-zinc-50 dark:bg-zinc-900">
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
            <View className="flex-row gap-2">
              <TouchableOpacity
                className="bg-zinc-100 dark:bg-zinc-700 px-4 py-2 rounded-full"
                onPress={() => router.push("/edit", { id })}
              >
                <Text className="text-zinc-700 dark:text-zinc-300">
                  编辑
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-red-50 dark:bg-red-900/30 px-4 py-2 rounded-full"
                onPress={handleDelete}
                disabled={deleting}
              >
                <Text className="text-red-600 dark:text-red-400">
                  {deleting ? "删除中..." : "删除"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView className="flex-1">
          {/* Content */}
          <View className="p-4">
            {/* Title */}
            <Text className="text-2xl font-bold text-zinc-900 dark:text-white mb-4">
              {caseData.title}
            </Text>

            {/* Meta Info */}
            <View className="flex-row items-center gap-3 mb-4">
              {caseData.category_name && (
                <View className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full">
                  <Text className="text-sm text-indigo-600 dark:text-indigo-400">
                    {caseData.category_name}
                  </Text>
                </View>
              )}
              <Text className="text-sm text-zinc-400 dark:text-zinc-500">
                {new Date(caseData.created_at).toLocaleDateString("zh-CN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </View>

            {/* Tags */}
            {caseData.tags && caseData.tags.length > 0 && (
              <View className="flex-row flex-wrap gap-2 mb-4">
                {caseData.tags.map((tag, index) => (
                  <View
                    key={index}
                    className="bg-zinc-100 dark:bg-zinc-700 px-3 py-1 rounded-full"
                  >
                    <Text className="text-sm text-zinc-600 dark:text-zinc-400">
                      #{tag}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Summary */}
            {caseData.summary && (
              <View className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-4 mb-4">
                <Text className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">
                  摘要
                </Text>
                <Text className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {caseData.summary}
                </Text>
              </View>
            )}

            {/* Content */}
            <View className="bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-sm border border-zinc-100 dark:border-zinc-700">
              <Text className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">
                正文
              </Text>
              <Text className="text-zinc-800 dark:text-zinc-200 leading-relaxed text-base">
                {caseData.content}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
}
