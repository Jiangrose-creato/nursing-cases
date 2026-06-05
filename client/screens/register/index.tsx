import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { useSafeRouter } from "@/hooks/useSafeRouter";
import { useAuth } from "@/contexts/AuthContext";
import Toast from "react-native-toast-message";

const APP_ICON = "https://coze-coding-project.tos.coze.site/gen_project_icon/2026-06-04/7647447672248598566_1780561104.png?sign=4902640798-1d3db6b421-0-88b7c4208a15fe7a3317f766833bb5cd1657ba3be4d67da4e4f32348450cbf0e";
const APP_NAME = "案例全库";

export default function RegisterScreen() {
  const router = useSafeRouter();
  const auth = useAuth();

  console.log("RegisterScreen - Full auth object:", JSON.stringify(Object.keys(auth || {})));
  console.log("RegisterScreen - auth.signUp type:", typeof auth?.signUp);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    if (!auth.isLoading) {
      setLocalLoading(false);
      if (auth.isAuthenticated) {
        router.replace("/");
      }
    }
  }, [auth.isLoading, auth.isAuthenticated]);

  const handleRegister = async () => {
    if (!email.trim()) {
      Toast.show({ type: "error", text1: "请输入邮箱" });
      return;
    }
    if (!password) {
      Toast.show({ type: "error", text1: "请输入密码" });
      return;
    }
    if (password.length < 6) {
      Toast.show({ type: "error", text1: "密码至少6位" });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: "error", text1: "两次密码不一致" });
      return;
    }

    setIsSubmitting(true);
    
    console.log("Auth object:", auth);
    console.log("Auth signUp method:", auth?.signUp);
    
    if (!auth?.signUp) {
      Toast.show({ type: "error", text1: "认证服务未就绪，请刷新页面" });
      setIsSubmitting(false);
      return;
    }
    
    const { error } = await auth.signUp(email.trim(), password);

    if (error) {
      Toast.show({ type: "error", text1: error });
      setIsSubmitting(false);
    } else {
      Toast.show({ type: "success", text1: "注册成功" });
      router.replace("/");
    }
  };

  if (localLoading) {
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
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 bg-zinc-50 dark:bg-zinc-900"
      >
        <View className="flex-1 justify-center px-6">
          {/* App Icon */}
          <View className="items-center mb-4">
            <Image
              source={{ uri: APP_ICON }}
              className="w-20 h-20 rounded-2xl"
              style={{ resizeMode: "cover" }}
            />
          </View>

          {/* App Name */}
          <Text className="text-2xl font-bold text-center text-zinc-900 dark:text-white mb-8">
            {APP_NAME}
          </Text>

          {/* Email Input */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              邮箱
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
              placeholder="请输入邮箱"
              placeholderTextColor="#a1a1aa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isSubmitting}
            />
          </View>

          {/* Password Input */}
          <View className="mb-4">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              密码
            </Text>
            <View className="relative">
              <TextInput
                className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 pr-12"
                placeholder="请输入密码（至少6位）"
                placeholderTextColor="#a1a1aa"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!isSubmitting}
              />
              <TouchableOpacity
                className="absolute right-4 top-1/2 -translate-y-1/2"
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color="#a1a1aa"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirm Password Input */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              确认密码
            </Text>
            <TextInput
              className="bg-white dark:bg-zinc-800 rounded-xl px-4 py-3.5 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700"
              placeholder="请再次输入密码"
              placeholderTextColor="#a1a1aa"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showPassword}
              editable={!isSubmitting}
            />
          </View>

          {/* Register Button */}
          <TouchableOpacity
            className="bg-indigo-500 rounded-xl py-4 items-center mb-4"
            onPress={handleRegister}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text className="text-white font-semibold text-base">注册</Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center">
            <Text className="text-zinc-500 dark:text-zinc-400">
              已有账号？
            </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text className="text-indigo-500 font-medium">去登录</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
