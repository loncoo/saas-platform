import React from 'react';
import Document, { Html, Head, Main, NextScript } from 'next/document';

class MyDocument extends Document {
  render() {
    return (
      <Html lang="zh-CN">
        <Head>
          {/* DNS预解析 */}
          <link rel="dns-prefetch" href="//localhost" />
          
          {/* 预连接 */}
          <link rel="preconnect" href="//localhost" crossOrigin="anonymous" />
          
          {/* 加载字体 */}
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
            rel="stylesheet"
          />
          
          {/* 移动设备视口优化 */}
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
          
          {/* 主题颜色 */}
          <meta name="theme-color" content="#0ea5e9" />
          
          {/* 苹果设备图标 */}
          <link rel="apple-touch-icon" href="/favicon.ico" />
          
          {/* 网站图标 */}
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
