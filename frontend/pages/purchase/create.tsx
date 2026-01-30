import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';
import SidebarNav from '../../components/SidebarNav';

interface Supplier {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  code: string;
}

interface PurchaseItem {
  productId: string;
  quantity: number;
  unitPrice: number;
  notes: string;
}

const CreatePurchaseOrder: NextPage = () => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [formData, setFormData] = useState({
    code: '',
    supplierId: '',
    expectedDeliveryDate: '',
    notes: '',
  });

  const [items, setItems] = useState<PurchaseItem[]>([
    { productId: '', quantity: 0, unitPrice: 0, notes: '' }
  ]);

  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const [suppRes, prodRes] = await Promise.all([
          api.get('/tenant/suppliers'),
          api.get('/tenant/products')
      ]);
      setSuppliers(suppRes.data.data || suppRes.data);
      setProducts(prodRes.data.data || prodRes.data);
    } catch (error) {
      console.error('Failed to fetch master data', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index: number, field: keyof PurchaseItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { productId: '', quantity: 0, unitPrice: 0, notes: '' }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
        const newItems = items.filter((_, i) => i !== index);
        setItems(newItems);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supplierId) {
        alert('请选择供应商');
        return;
    }
    
    for (const item of items) {
        if (!item.productId || item.quantity <= 0 || item.unitPrice < 0) {
            alert('请完善采购明细信息');
            return;
        }
    }

    try {
      setLoading(true);
      await api.post('/tenant/purchase-orders', {
          ...formData,
          code: formData.code || `PO-${Date.now()}`,
          expectedDeliveryDate: formData.expectedDeliveryDate ? new Date(formData.expectedDeliveryDate).toISOString() : null,
          items: items.map(item => ({
              ...item,
              quantity: Number(item.quantity),
              unitPrice: Number(item.unitPrice)
          }))
      });
      router.push('/purchase');
    } catch (error) {
      console.error('Failed to create purchase order', error);
      alert('创建采购单失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
      return items.reduce((sum, item) => sum + (Number(item.quantity || 0) * Number(item.unitPrice || 0)), 0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>新建采购单 - 智能工单平台</title>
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
              <h2 className="ml-4 text-lg font-medium text-gray-900">新建采购单</h2>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              
              {/* Basic Info */}
              <div>
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">基本信息</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                        采购单号
                        </label>
                        <input
                        type="text"
                        name="code"
                        id="code"
                        value={formData.code}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="留空自动生成"
                        />
                    </div>

                    <div>
                        <label htmlFor="supplierId" className="block text-sm font-medium text-gray-700">
                        供应商 <span className="text-red-500">*</span>
                        </label>
                        <select
                        name="supplierId"
                        id="supplierId"
                        required
                        value={formData.supplierId}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                        <option value="">请选择供应商</option>
                        {suppliers.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="expectedDeliveryDate" className="block text-sm font-medium text-gray-700">
                        预计交期
                        </label>
                        <input
                        type="date"
                        name="expectedDeliveryDate"
                        id="expectedDeliveryDate"
                        value={formData.expectedDeliveryDate}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                    </div>

                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                        备注
                        </label>
                        <input
                        type="text"
                        name="notes"
                        id="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                    </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">采购明细</h3>
                    <button
                        type="button"
                        onClick={addItem}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                        <svg className="-ml-0.5 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        添加商品
                    </button>
                </div>
                
                <div className="space-y-4">
                    {items.map((item, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 items-start md:items-end">
                            <div className="w-full md:flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">产品</label>
                                <select
                                    value={item.productId}
                                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                >
                                    <option value="">选择产品</option>
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full md:w-32">
                                <label className="block text-xs font-medium text-gray-500 mb-1">数量</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.quantity}
                                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                />
                            </div>
                            <div className="w-full md:w-32">
                                <label className="block text-xs font-medium text-gray-500 mb-1">单价 (¥)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={item.unitPrice}
                                    onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                />
                            </div>
                            <div className="w-full md:w-32">
                                <label className="block text-xs font-medium text-gray-500 mb-1">小计</label>
                                <div className="py-1 px-2 text-sm font-bold text-gray-700">
                                    ¥{(Number(item.quantity || 0) * Number(item.unitPrice || 0)).toFixed(2)}
                                </div>
                            </div>
                            <div className="flex-shrink-0 pb-1">
                                <button
                                    type="button"
                                    onClick={() => removeItem(index)}
                                    className="text-red-600 hover:text-red-800 p-1"
                                    title="删除"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                    
                    <div className="flex justify-end pt-2 text-lg font-bold text-gray-900">
                        总金额: ¥{calculateTotal().toFixed(2)}
                    </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 border-t pt-4">
                <Link href="/purchase" className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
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

export default CreatePurchaseOrder;
