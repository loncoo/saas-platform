import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';
import SidebarNav from '../../components/SidebarNav';

interface WorkOrder {
  id: string;
  code: string;
  product?: {
    id: string;
    name: string;
    code: string;
  };
}

const CreateInspection: NextPage = () => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Data sources
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    workOrderId: '',
    productId: '',
    inspector: '',
    quantity: 0,
    defects: 0,
    result: 'PASS',
    notes: '',
    inspectionDate: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const response = await api.get('/tenant/work-orders');
      const data = response.data.data || response.data;
      setWorkOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch work orders', error);
    }
  };

  const handleWorkOrderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const woId = e.target.value;
    const wo = workOrders.find(w => w.id === woId);
    setSelectedWorkOrder(wo || null);
    setFormData(prev => ({
        ...prev,
        workOrderId: woId,
        productId: wo?.product?.id || ''
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.workOrderId || !formData.inspector || formData.quantity <= 0) {
        alert('请完善必填信息');
        return;
    }

    try {
      setLoading(true);
      await api.post('/tenant/quality-inspections', {
          ...formData,
          quantity: Number(formData.quantity),
          defects: Number(formData.defects),
          inspectionDate: new Date(formData.inspectionDate).toISOString(),
      });
      router.push('/quality');
    } catch (error) {
      console.error('Failed to create inspection', error);
      alert('创建质检记录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>新增质检 - 智能工单平台</title>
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
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="w-64 bg-white shadow-lg fixed h-full">
          <div className="flex items-center justify-center h-16 border-b">
            <h1 className="text-xl font-bold text-primary-600">智能工单平台</h1>
          </div>
          <nav className="px-4 py-4 space-y-1">
            <SidebarNav />
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen transition-all duration-300">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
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
              <h2 className="ml-4 text-lg font-medium text-gray-900">新增质检</h2>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div>
                <label htmlFor="workOrderId" className="block text-sm font-medium text-gray-700">
                  关联工单 <span className="text-red-500">*</span>
                </label>
                <select
                  name="workOrderId"
                  id="workOrderId"
                  required
                  value={formData.workOrderId}
                  onChange={handleWorkOrderChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
                  <option value="">请选择工单</option>
                  {workOrders.map(wo => (
                    <option key={wo.id} value={wo.id}>{wo.code} - {wo.product?.name}</option>
                  ))}
                </select>
              </div>

              {selectedWorkOrder && (
                  <div className="bg-blue-50 p-3 rounded-md text-sm text-blue-800">
                      <strong>关联产品:</strong> {selectedWorkOrder.product?.name} ({selectedWorkOrder.product?.code})
                  </div>
              )}

              <div>
                <label htmlFor="inspector" className="block text-sm font-medium text-gray-700">
                  质检员 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="inspector"
                  id="inspector"
                  required
                  value={formData.inspector}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="请输入质检员姓名"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700">
                    检验数量 <span className="text-red-500">*</span>
                    </label>
                    <input
                    type="number"
                    name="quantity"
                    id="quantity"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                </div>
                <div>
                    <label htmlFor="defects" className="block text-sm font-medium text-gray-700">
                    不合格数量
                    </label>
                    <input
                    type="number"
                    name="defects"
                    id="defects"
                    min="0"
                    value={formData.defects}
                    onChange={handleChange}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                </div>
              </div>

              <div>
                <label htmlFor="result" className="block text-sm font-medium text-gray-700">
                  质检结果
                </label>
                <select
                  name="result"
                  id="result"
                  value={formData.result}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                >
                  <option value="PASS">合格 (PASS)</option>
                  <option value="FAIL">不合格 (FAIL)</option>
                </select>
              </div>

              <div>
                <label htmlFor="inspectionDate" className="block text-sm font-medium text-gray-700">
                  质检日期
                </label>
                <input
                  type="date"
                  name="inspectionDate"
                  id="inspectionDate"
                  value={formData.inspectionDate}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  备注
                </label>
                <textarea
                  name="notes"
                  id="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                  placeholder="质检备注信息"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <Link href="/quality" className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                  取消
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                    loading ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CreateInspection;
