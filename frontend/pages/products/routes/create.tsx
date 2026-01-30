import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../../lib/api';
import SidebarNav from '../../../components/SidebarNav';

interface Product {
  id: string;
  name: string;
  code: string;
}

interface Workstation {
  id: string;
  name: string;
  code: string;
}

interface ProcessNode {
  sequence: number;
  nodeName: string;
  workstationId: string;
  standardTime?: number;
  description?: string;
}

const CreateProcessRoute: NextPage = () => {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Data sources
  const [products, setProducts] = useState<Product[]>([]);
  const [workstations, setWorkstations] = useState<Workstation[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    productId: '',
    code: '',
    name: '',
    version: 'v1.0',
    status: 'ACTIVE',
    isDefault: true,
  });

  // Nodes state
  const [nodes, setNodes] = useState<ProcessNode[]>([
    { sequence: 10, nodeName: '', workstationId: '', standardTime: 0 }
  ]);

  useEffect(() => {
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const [productsRes, workstationsRes] = await Promise.all([
        api.get('/tenant/products'),
        api.get('/tenant/workstations')
      ]);
      
      const productsData = productsRes.data.data || productsRes.data;
      const workstationsData = workstationsRes.data.data || workstationsRes.data;
      
      setProducts(Array.isArray(productsData) ? productsData : []);
      setWorkstations(Array.isArray(workstationsData) ? workstationsData : []);
    } catch (error) {
      console.error('Failed to fetch master data', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
        setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Node operations
  const handleNodeChange = (index: number, field: keyof ProcessNode, value: any) => {
    const newNodes = [...nodes];
    newNodes[index] = { ...newNodes[index], [field]: value };
    setNodes(newNodes);
  };

  const addNode = () => {
    const lastSequence = nodes.length > 0 ? nodes[nodes.length - 1].sequence : 0;
    setNodes([...nodes, { sequence: lastSequence + 10, nodeName: '', workstationId: '', standardTime: 0 }]);
  };

  const removeNode = (index: number) => {
    if (nodes.length > 1) {
        const newNodes = nodes.filter((_, i) => i !== index);
        setNodes(newNodes);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.productId || !formData.code || !formData.name) {
        alert('请填写必填字段');
        return;
    }
    
    // Nodes validation
    for (const node of nodes) {
        if (!node.nodeName || !node.workstationId) {
            alert('请完善所有工序节点的名称和工位信息');
            return;
        }
    }

    try {
      setLoading(true);
      await api.post('/tenant/process-routes', {
          ...formData,
          nodes: nodes.map(node => ({
              ...node,
              standardTime: Number(node.standardTime)
          }))
      });
      router.push('/products/routes');
    } catch (error) {
      console.error('Failed to create process route', error);
      alert('创建工艺路线失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>新增工艺路线 - 智能工单平台</title>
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
              <h2 className="ml-4 text-lg font-medium text-gray-900">新增工艺路线</h2>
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
                        <label htmlFor="productId" className="block text-sm font-medium text-gray-700">
                        所属产品 <span className="text-red-500">*</span>
                        </label>
                        <select
                        name="productId"
                        id="productId"
                        required
                        value={formData.productId}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                        <option value="">请选择产品</option>
                        {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                        ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                        路线编号 <span className="text-red-500">*</span>
                        </label>
                        <input
                        type="text"
                        name="code"
                        id="code"
                        required
                        value={formData.code}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="例如：PR-PROD001-V1"
                        />
                    </div>

                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        路线名称 <span className="text-red-500">*</span>
                        </label>
                        <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="例如：标准生产流程"
                        />
                    </div>

                    <div>
                        <label htmlFor="version" className="block text-sm font-medium text-gray-700">
                        版本号 <span className="text-red-500">*</span>
                        </label>
                        <input
                        type="text"
                        name="version"
                        id="version"
                        required
                        value={formData.version}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                    </div>

                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                        状态
                        </label>
                        <select
                        name="status"
                        id="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                        <option value="ACTIVE">启用</option>
                        <option value="DRAFT">草稿</option>
                        <option value="ARCHIVED">归档</option>
                        </select>
                    </div>

                    <div className="flex items-center pt-6">
                        <input
                        id="isDefault"
                        name="isDefault"
                        type="checkbox"
                        checked={formData.isDefault}
                        onChange={handleChange}
                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label htmlFor="isDefault" className="ml-2 block text-sm text-gray-900">
                        设为默认路线
                        </label>
                    </div>
                </div>
              </div>

              {/* Process Nodes */}
              <div>
                <div className="flex justify-between items-center mb-4 border-b pb-2">
                    <h3 className="text-lg font-medium leading-6 text-gray-900">工序节点</h3>
                    <button
                        type="button"
                        onClick={addNode}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded text-primary-700 bg-primary-100 hover:bg-primary-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                        <svg className="-ml-0.5 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        添加工序
                    </button>
                </div>
                
                <div className="space-y-4">
                    {nodes.map((node, index) => (
                        <div key={index} className="flex flex-col md:flex-row gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 items-start md:items-end">
                            <div className="w-full md:w-20">
                                <label className="block text-xs font-medium text-gray-500 mb-1">序号</label>
                                <input
                                    type="number"
                                    value={node.sequence}
                                    onChange={(e) => handleNodeChange(index, 'sequence', Number(e.target.value))}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                />
                            </div>
                            <div className="w-full md:flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">工序名称</label>
                                <input
                                    type="text"
                                    value={node.nodeName}
                                    onChange={(e) => handleNodeChange(index, 'nodeName', e.target.value)}
                                    placeholder="例如：激光切割"
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                />
                            </div>
                            <div className="w-full md:flex-1">
                                <label className="block text-xs font-medium text-gray-500 mb-1">执行工位</label>
                                <select
                                    value={node.workstationId}
                                    onChange={(e) => handleNodeChange(index, 'workstationId', e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                >
                                    <option value="">选择工位</option>
                                    {workstations.map(ws => (
                                        <option key={ws.id} value={ws.id}>{ws.name} ({ws.code})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="w-full md:w-32">
                                <label className="block text-xs font-medium text-gray-500 mb-1">标准工时(分)</label>
                                <input
                                    type="number"
                                    value={node.standardTime}
                                    onChange={(e) => handleNodeChange(index, 'standardTime', e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm"
                                />
                            </div>
                            <div className="flex-shrink-0 pb-1">
                                <button
                                    type="button"
                                    onClick={() => removeNode(index)}
                                    className="text-red-600 hover:text-red-800 p-1"
                                    title="删除工序"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 border-t pt-4">
                <Link href="/products/routes" className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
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

export default CreateProcessRoute;
