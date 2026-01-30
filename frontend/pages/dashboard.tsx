import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import api from '../lib/api';
import Layout from '../components/Layout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const Dashboard: NextPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [productionTrend, setProductionTrend] = useState<any[]>([]);
  const [financialTrend, setFinancialTrend] = useState<any[]>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, prodTrendRes, finTrendRes] = await Promise.all([
          api.get('/tenant/analytics/dashboard'),
          api.get('/tenant/analytics/production-trend'),
          api.get('/tenant/analytics/financial-trend')
      ]);
      setStats(statsRes.data.data || statsRes.data);
      setProductionTrend(prodTrendRes.data.data || prodTrendRes.data);
      setFinancialTrend(finTrendRes.data.data || finTrendRes.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
      return (
          <Layout title="仪表盘">
              <div className="flex items-center justify-center h-screen">
                  <div className="text-xl text-gray-500">加载数据中...</div>
              </div>
          </Layout>
      );
  }

  return (
    <Layout title="仪表盘">
      <Head>
        <title>智能工单平台 - 仪表盘</title>
        <meta name="description" content="智能工单平台用户仪表盘" />
      </Head>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        
        {/* Work Order Stats */}
        <Link href="/workorders" className="block group">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
                    <span className="text-2xl">📋</span>
                </div>
                <div className="text-sm font-medium text-gray-500">
                    待处理: {stats?.workOrders?.draft || 0}
                </div>
                </div>
                <div>
                <p className="text-sm font-medium text-gray-500">总工单</p>
                <div className="flex items-baseline justify-between">
                    <h3 className="text-2xl font-bold text-gray-900 mt-1 group-hover:text-primary-600 transition-colors">
                        {stats?.workOrders?.total || 0}
                    </h3>
                    <span className="text-xs text-gray-400">
                        {stats?.production?.scrapRate || 0}% 废品率
                    </span>
                </div>
                </div>
            </div>
        </Link>

        {/* Sales Stats */}
        <Link href="/sales" className="block group">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-green-50 text-green-600">
                    <span className="text-2xl">💰</span>
                </div>
                </div>
                <div>
                <p className="text-sm font-medium text-gray-500">本月销售额</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1 group-hover:text-primary-600 transition-colors">
                    ¥{stats?.financials?.sales?.toLocaleString() || 0}
                </h3>
                </div>
            </div>
        </Link>

        {/* Purchase Stats */}
        <Link href="/purchase" className="block group">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-yellow-50 text-yellow-600">
                    <span className="text-2xl">🛒</span>
                </div>
                </div>
                <div>
                <p className="text-sm font-medium text-gray-500">采购支出</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1 group-hover:text-primary-600 transition-colors">
                    ¥{stats?.financials?.purchase?.toLocaleString() || 0}
                </h3>
                </div>
            </div>
        </Link>

        {/* Inventory Stats */}
        <Link href="/inventory" className="block group">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow duration-200">
                <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
                    <span className="text-2xl">📦</span>
                </div>
                <div className={`text-sm font-medium ${stats?.inventory?.outOfStock > 0 ? 'text-red-500' : 'text-green-500'}`}>
                    缺货: {stats?.inventory?.outOfStock || 0}
                </div>
                </div>
                <div>
                <p className="text-sm font-medium text-gray-500">库存品项</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1 group-hover:text-primary-600 transition-colors">
                    {stats?.inventory?.totalItems || 0}
                </h3>
                </div>
            </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent work orders */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Recent Orders Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">最近工单</h3>
              <Link href="/workorders" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                查看全部
                <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      工单编号
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      产品
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      状态
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      创建时间
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {stats?.recentActivities?.workOrders?.map((order: any, index: number) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {order.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.product?.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium 
                            ${order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 
                              order.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentActivities?.workOrders || stats.recentActivities.workOrders.length === 0) && (
                      <tr><td colSpan={4} className="p-4 text-center text-gray-500">暂无工单</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">生产趋势 (最近7天)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={productionTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="count" stroke="#8884d8" name="完工数量" />
                    </LineChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">收支概览 (最近6个月)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={financialTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="sales" fill="#82ca9d" name="销售额" />
                        <Bar dataKey="purchase" fill="#ffc658" name="采购额" />
                    </BarChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">工单状态分布</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={[
                            { name: '草稿', count: stats?.workOrders?.breakdown?.find((x:any) => x.status === 'DRAFT')?._count?.id || 0 },
                            { name: '进行中', count: stats?.workOrders?.breakdown?.find((x:any) => x.status === 'IN_PROGRESS')?._count?.id || 0 },
                            { name: '已完成', count: stats?.workOrders?.breakdown?.find((x:any) => x.status === 'COMPLETED')?._count?.id || 0 },
                        ]}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="count" fill="#8884d8" name="工单数量" />
                    </BarChart>
                </ResponsiveContainer>
              </div>
          </div>

        </div>

        {/* Right Column - Quick Actions & Notifications */}
        <div className="space-y-8">
          {/* Quick actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">快速操作</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link href="/workorders/create" className="block">
                <div className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-xl hover:border-primary-200 hover:bg-primary-50 transition-all cursor-pointer group">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="text-xl">📋</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 group-hover:text-primary-700">创建工单</p>
                </div>
              </Link>
              <Link href="/sales/create" className="block">
                <div className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-xl hover:border-primary-200 hover:bg-primary-50 transition-all cursor-pointer group">
                  <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="text-xl">💰</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 group-hover:text-primary-700">创建销售</p>
                </div>
              </Link>
              <Link href="/purchase/create" className="block">
                <div className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-xl hover:border-primary-200 hover:bg-primary-50 transition-all cursor-pointer group">
                  <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="text-xl">🛒</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 group-hover:text-primary-700">创建采购</p>
                </div>
              </Link>
              <Link href="/inventory/create-transaction" className="block">
                <div className="flex flex-col items-center justify-center p-4 border border-gray-200 rounded-xl hover:border-primary-200 hover:bg-primary-50 transition-all cursor-pointer group">
                  <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="text-xl">📦</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700 group-hover:text-primary-700">库存操作</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">最近销售</h3>
            <div className="space-y-4">
                {stats?.recentActivities?.sales?.map((sale: any, idx: number) => (
                    <div key={idx} className="flex items-start p-3 bg-gray-50 border border-gray-100 rounded-lg">
                        <div className="text-green-500 mr-3 mt-0.5">
                            <span className="text-xl">💰</span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-900">{sale.customer?.name} - ¥{Number(sale.totalAmount).toFixed(2)}</p>
                            <p className="text-xs text-gray-600 mt-1">{sale.code} | {new Date(sale.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                ))}
                {(!stats?.recentActivities?.sales || stats.recentActivities.sales.length === 0) && (
                    <div className="text-gray-500 text-sm text-center">暂无销售记录</div>
                )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
