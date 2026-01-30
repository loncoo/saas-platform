/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  swcMinify: true,
  env: {
    API_BASE_URL: process.env.API_BASE_URL,
  },
  // 性能优化配置
  images: {
    domains: [], // 添加图片域名
    formats: ['image/avif', 'image/webp'], // 启用现代图片格式
    minimumCacheTTL: 60 * 60 * 24 * 7, // 图片缓存7天
  },
  // 配置CDN路径
  assetPrefix: process.env.NEXT_PUBLIC_CDN_URL || '',
  // 启用Gzip压缩
  compress: true,
  // 优化字体加载
  webpack: (config, { isServer }) => {
    // 优化字体加载
    config.module.rules.push({
      test: /\.(woff|woff2|eot|ttf|otf)$/,
      type: 'asset/resource',
      generator: {
        filename: 'fonts/[name].[hash][ext]',
      },
    });

    // 优化打包
    if (!isServer) {
      // 客户端打包优化
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          vendor: {
            test: /[\\/]node_modules[\\/]/,
            name: 'vendors',
            chunks: 'all',
          },
        },
      };
    }

    return config;
  },
};

module.exports = nextConfig;