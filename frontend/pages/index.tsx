import React from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';

const Home: NextPage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Head>
        <title>智能工单平台 - 首页</title>
        <meta name="description" content="SaaS-based智能工单平台，提供多租户架构的企业级解决方案" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="md:w-1/2 mb-8 md:mb-0">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">智能工单平台</h1>
                <p className="text-xl mb-8">
                  基于SaaS的多租户架构解决方案，为企业提供高效的工单管理、生产调度和资源优化服务
                </p>
                <div className="flex space-x-4">
                  <Link href="/login" className="btn bg-white text-primary-700 hover:bg-gray-100">
                    登录
                  </Link>
                  <Link href="/register" className="btn bg-transparent border border-white text-white hover:bg-white hover:text-primary-700">
                    注册
                  </Link>
                </div>
              </div>
              <div className="md:w-1/2">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 shadow-lg">
                  <div className="text-center">
                    <h3 className="text-2xl font-bold mb-4">平台核心功能</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-white/20 rounded-lg p-4">
                        <h4 className="font-bold mb-2">工单管理</h4>
                        <p className="text-sm">高效创建、跟踪和管理工单</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-4">
                        <h4 className="font-bold mb-2">生产调度</h4>
                        <p className="text-sm">智能排产和资源优化</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-4">
                        <h4 className="font-bold mb-2">外协管理</h4>
                        <p className="text-sm">合作伙伴和外包任务管理</p>
                      </div>
                      <div className="bg-white/20 rounded-lg p-4">
                        <h4 className="font-bold mb-2">质量管理</h4>
                        <p className="text-sm">全面的质量检测和缺陷管理</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">平台特性</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="card shadow-hover">
                <div className="bg-primary-100 text-primary-600 p-4 rounded-lg mb-4 inline-block">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">多租户架构</h3>
                <p className="text-gray-600">基于PostgreSQL模式隔离的多租户架构，确保数据安全和隔离</p>
              </div>
              <div className="card shadow-hover">
                <div className="bg-success-100 text-success-600 p-4 rounded-lg mb-4 inline-block">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">模块化设计</h3>
                <p className="text-gray-600">模块化的业务功能设计，支持按需扩展和定制</p>
              </div>
              <div className="card shadow-hover">
                <div className="bg-warning-100 text-warning-600 p-4 rounded-lg mb-4 inline-block">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">订阅计费</h3>
                <p className="text-gray-600">灵活的订阅计费模型，支持多种计费方式和周期</p>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">客户评价</h2>
            <div className="max-w-4xl mx-auto">
              <div className="card">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                    A
                  </div>
                  <div className="ml-4">
                    <h4 className="font-bold">阿里巴巴集团</h4>
                    <p className="text-gray-600">生产运营总监</p>
                  </div>
                </div>
                <p className="text-gray-700 mb-4">
                  智能工单平台帮助我们实现了生产流程的数字化转型，提高了生产效率和管理水平。多租户架构让我们能够灵活管理不同业务单元的工单，非常适合大型企业的需求。
                </p>
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-secondary-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">智能工单平台</h3>
              <p className="text-gray-400">
                为企业提供高效的工单管理和生产调度解决方案
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4">产品</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">工单管理</Link></li>
                <li><Link href="#" className="hover:text-white">生产调度</Link></li>
                <li><Link href="#" className="hover:text-white">外协管理</Link></li>
                <li><Link href="#" className="hover:text-white">质量管理</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">公司</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">关于我们</Link></li>
                <li><Link href="#" className="hover:text-white">联系我们</Link></li>
                <li><Link href="#" className="hover:text-white">加入我们</Link></li>
                <li><Link href="#" className="hover:text-white">博客</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4">支持</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="#" className="hover:text-white">帮助中心</Link></li>
                <li><Link href="#" className="hover:text-white">文档</Link></li>
                <li><Link href="#" className="hover:text-white">API文档</Link></li>
                <li><Link href="#" className="hover:text-white">常见问题</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2024 智能工单平台. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
