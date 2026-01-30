import React, { useEffect } from 'react';
import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // 路由预加载优化
  useEffect(() => {
    // 预加载常用路由
    const preloadRoutes = async () => {
      try {
        // 预加载登录和注册页面
        await router.prefetch('/login');
        await router.prefetch('/register');
        // 预加载仪表盘页面
        await router.prefetch('/dashboard');
      } catch (error) {
        console.error('Error preloading routes:', error);
      }
    };

    preloadRoutes();
  }, [router]);

  return <Component {...pageProps} />;
}

export default MyApp;
