import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';

const Outsourcing: NextPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [outsourcingTasks, setOutsourcingTasks] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 模拟数据
  useEffect(() => {
    // 模拟API请求
    setTimeout(() => {
      const mockTasks = [
        {
          id: 'OS-2024-001',
          title: 'PCB电路板加工',
          supplier: '深圳电子科技有限公司',
          quantity: 5000,
          status: '已下单',
          startDate: '2024-01-20',
          dueDate: '2024-01-30',
          progress: 25,
          contact: '张经理',
          phone: '13800138001',
        },
        {
          id: 'OS-2024-002',
          title: '外壳注塑加工',
          supplier: '东莞精密模具厂',
          quantity: 10000,
          status: '生产中',
          startDate: '2024-01-18',
          dueDate: '2024-01-28',
          progress: 60,
          contact: '李厂长',
          phone: '13900139002',
        },
        {
          id: 'OS-2024-003',
          title: '包装材料采购',
          supplier: '广州包装材料有限公司',
          quantity: 20000,
          status: '已完成',
          startDate: '2024-01-15',
          dueDate: '2024-01-22',
          progress: 100,
          contact: '王经理',
          phone: '13700137003',
        },
        {
          id: 'OS-2024-004',
          title: '芯片采购',
          supplier: '上海半导体科技有限公司',
          quantity: 5000,
          status: '待下单',
          startDate: '',
          dueDate: '2024-02-05',
          progress: 0,
          contact: '陈经理',
          phone: '13600136004',
        },
      ];

      const mockSuppliers = [
        {
          id: 'SP-001',
          name: '深圳电子科技有限公司',
          contact: '张经理',
          phone: '13800138001',
          address: '深圳市南山区科技园',
          rating: 4.8,
          status: '活跃',
        },
        {
          id: 'SP-002',
          name: '东莞精密模具厂',
          contact: '李厂长',
          phone: '13900139002',
          address: '东莞市长安镇模具城',
          rating: 4.5,
          status: '活跃',
        },
        {
          id: 'SP-003',
          name: '广州包装材料有限公司',
          contact: '王经理',
          phone: '13700137003',
          address: '广州市白云区工业区',
          rating: 4.2,
          status: '活跃',
        },
        {
          id: 'SP-004',
          name: '上海半导体科技有限公司',
          contact: '陈经理',
          phone: '13600136004',
          address: '上海市浦东新区张江高科技园区',
          rating: 4.9,
          status: '活跃',
        },
      ];

      setOutsourcingTasks(mockTasks);
      setSuppliers(mockSuppliers);
      setLoading(false);
    }, 500);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case '待下单':
        return 'warning';
      case '已下单':
        return 'primary';
      case '生产中':
        return 'info';
      case '已完成':
        return 'success';
      case '已取消':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>智能工单平台 - 外协管理</title>
        <meta name="description" content="智能工单平台外协管理" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-xl font-bold text-primary-600">智能工单平台</h2>
              <button onClick={() => setSidebarOpen(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
              <SidebarNav />
            </nav>
            <div className="p-4 border-t">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                  U
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium">用户名称</p>
                  <p className="text-xs text-gray-500">user@example.com</p>
                </div>
                <button className="ml-auto text-gray-400 hover:text-gray-500">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="w-64 bg-white shadow-lg">
          <div className="flex items-center justify-center h-16 border-b">
            <h1 className="text-xl font-bold text-primary-600">智能工单平台</h1>
          </div>
          <nav className="px-4 py-4 space-y-1">
            <SidebarNav />
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:h-screen">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between h-16 px-4">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden text-gray-500 hover:text-gray-700"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="ml-4 text-lg font-medium text-gray-900">外协管理</h2>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/outsourcing/create" className="bg-primary-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-700 transition-colors">
                创建外协任务
              </Link>
              <button className="text-gray-500 hover:text-gray-700">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <div className="relative">
                <button className="flex items-center">
                  <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                    U
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-700">用户名称</span>
                  <svg className="ml-1 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm mb-6">
            <div className="border-b">
              <nav className="flex -mb-px space-x-8">">">">">">"\