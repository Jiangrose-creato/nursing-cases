import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { Screen } from "@/components/Screen";
import { useSafeRouter } from "@/hooks/useSafeRouter";
import { useAuth } from "@/contexts/AuthContext";

const APP_ICON = "https://coze-coding-project.tos.coze.site/gen_project_icon/2026-06-04/7647447672248598566_1780561104.png?sign=4902640798-1d3db6b421-0-88b7c4208a15fe7a3317f766833bb5cd1657ba3be4d67da4e4f32348450cbf0e";

export default function ProfileScreen() {
  const router = useSafeRouter();
  const auth = useAuth();

  const handleLogout = () => {
    Alert.alert(
      "确认退出",
      "确定要退出登录吗？",
      [
        { text: "取消", style: "cancel" },
        {
          text: "退出",
          style: "destructive",
          onPress: async () => {
            const authAny = auth as any;
            await authAny.signOut();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const authAny = auth as any;
  const userEmail = authAny.user?.email || "未设置";
  const createdAt = authAny.user?.created_at
    ? new Date(authAny.user.created_at).toLocaleDateString("zh-CN")
    : "未知";

  return (
    <Screen>
      <View className="flex-1 bg-zinc-50 dark:bg-zinc-900">
        {/* Header */}
        <View className="bg-white dark:bg-zinc-800 px-4 pt-12 pb-4 border-b border-zinc-100 dark:border-zinc-700">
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
              个人中心
            </Text>
            <View className="w-10" />
          </View>
        </View>

        <View className="flex-1 p-4">
          {/* User Info Card */}
          <View className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-sm mb-6">
            <View className="items-center mb-6">
              <Image
                source={{ uri: APP_ICON }}
                className="w-20 h-20 rounded-full"
                style={{ resizeMode: "cover" }}
              />
              <Text className="text-lg font-semibold text-zinc-900 dark:text-white mt-3">
                {userEmail.split("@")[0]}
              </Text>
            </View>

            <View className="border-t border-zinc-100 dark:border-zinc-700 pt-4">
              <View className="flex-row items-center justify-between py-3">
                <Text className="text-zinc-500 dark:text-zinc-400">邮箱</Text>
                <Text className="text-zinc-900 dark:text-white">{userEmail}</Text>
              </View>
              <View className="flex-row items-center justify-between py-3">
                <Text className="text-zinc-500 dark:text-zinc-400">注册时间</Text>
                <Text className="text-zinc-900 dark:text-white">{createdAt}</Text>
              </View>
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-red-50 dark:bg-red-900/30 rounded-xl py-4 items-center"
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Text className="text-red-600 dark:text-red-400 font-semibold text-base">
              退出登录
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Screen>
  );
}
