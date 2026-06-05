import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LogBox } from 'react-native';
import Toast from 'react-native-toast-message';
import { Provider } from '@/components/Provider';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { useEffect } from 'react';
import { useSegments } from 'expo-router';

import '../global.css';

LogBox.ignoreLogs([
  "TurboModuleRegistry.getEnforcing(...): 'RNMapsAirModule' could not be found",
]);

// 路由守卫组件
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;
    // 这里不需要导航逻辑，因为 useAuth 会在 session 变化时自动更新
  }, [isAuthenticated, isLoading, segments]);

  // 加载中时显示加载指示器
  if (isLoading) {
    return null;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <Provider>
      <AuthProvider>
        <AuthGuard>
          <Stack
            screenOptions={{
              animation: 'slide_from_right',
              gestureEnabled: true,
              gestureDirection: 'horizontal',
              headerShown: false
            }}
          >
            <Stack.Screen name="index" options={{ title: "" }} />
            <Stack.Screen name="case" options={{ title: "案例详情" }} />
            <Stack.Screen name="add" options={{ title: "新增案例" }} />
            <Stack.Screen name="edit" options={{ title: "编辑案例" }} />
            <Stack.Screen name="login" options={{ title: "登录" }} />
            <Stack.Screen name="register" options={{ title: "注册" }} />
            <Stack.Screen name="profile" options={{ title: "个人中心" }} />
          </Stack>
          <Toast />
        </AuthGuard>
      </AuthProvider>
    </Provider>
  );
}
