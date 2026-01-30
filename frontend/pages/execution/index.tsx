import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import api from '../../lib/api';
import { useTenantStore } from '../../stores/tenantStore';

interface ProductionTask {
  id: string;
  name: string;
  status: string;
  sequence: number;
  workOrder: {
    code: string;
    product: {
      name: string;
    };
    quantity: number;
  };
}

const Execution: NextPage = () => {
  const [tasks, setTasks] = useState<ProductionTask[]>([]);
  const [loading, setLoading] = useState(true);
  const tenantId = useTenantStore((state) => state.tenantId);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<ProductionTask | null>(null);
  const [reportData, setReportData] = useState({
    quantity: 0,
    scrapQuantity: 0,
  });

  useEffect(() => {
    // In a real app, we would fetch tasks assigned to the current user or workstation
    // For now, we fetch work orders and their tasks
    fetchTasks();
  }, [tenantId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      // Hack: Since we don't have a direct "my tasks" endpoint yet, 
      // we'll fetch work orders and extract tasks. 
      // Ideally: GET /tenant/work-orders/tasks?assignee=me
      const response = await api.get('/tenant/work-orders');
      const wos = response.data.data || response.data;
      
      let allTasks: ProductionTask[] = [];
      if (Array.isArray(wos)) {
          // We need to fetch details for each WO to get tasks
          // This is inefficient but works for MVP demo without new backend endpoints
          for (const wo of wos) {
              try {
                  const detailRes = await api.get(`/tenant/work-orders/${wo.id}`);
                  const detail = detailRes.data.data || detailRes.data;
                  if (detail.tasks && Array.isArray(detail.tasks)) {
                      const woTasks = detail.tasks.map((t: any) => ({
                          ...t,
                          workOrder: {
                              id: wo.id,
                              code: wo.code,
                              product: wo.product,
                              quantity: wo.quantity
                          }
                      }));
                      allTasks = [...allTasks, ...woTasks];
                  }
              } catch (e) {}
          }
      }
      // Filter tasks that are ready for execution (e.g. not COMPLETED)
      setTasks(allTasks.filter(t => t.status !== 'COMPLETED'));
    } catch (error) {
      console.error('Failed to fetch tasks', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReportClick = (task: ProductionTask) => {
    setSelectedTask(task);
    setReportData({ quantity: 0, scrapQuantity: 0 });
    setReportModalOpen(true);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;

    try {
      await api.post('/tenant/production-records', {
        workOrderId: (selectedTask.workOrder as any).id,
        taskId: selectedTask.id,
        quantity: Number(reportData.quantity),
        scrapQuantity: Number(reportData.scrapQuantity),
        duration: 3600 // Mock duration 1 hour
      });
      
      alert('报工成功！');
      setReportModalOpen(false);
      fetchTasks(); // Refresh list
    } catch (error) {
      console.error('Report failed', error);
      alert('报工失败');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>智能工单平台 - 生产执行</title>
      </Head>

      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">生产执行终端</h1>
            </div>
            <div className="flex items-center">
               <Link href="/dashboard" className="text-primary-600 hover:text-primary-800">
                 返回管理后台
               </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-lg font-medium text-gray-900">待执行任务</h2>
        </div>

        {loading ? (
          <div className="text-center py-10">加载中...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-white rounded-lg shadow">暂无任务</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <div key={task.id} className="bg-white overflow-hidden shadow rounded-lg border-l-4 border-primary-500">
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                     <span className="text-sm font-medium text-gray-500">#{task.sequence} {task.name}</span>
                     <span className={`px-2 py-1 text-xs rounded-full ${task.status === 'IN_PROGRESS' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                       {task.status}
                     </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{task.workOrder.product?.name}</h3>
                  <p className="text-sm text-gray-600 mb-1">工单: {task.workOrder.code}</p>
                  <p className="text-sm text-gray-600 mb-4">计划数量: {task.workOrder.quantity}</p>
                  
                  <button 
                    onClick={() => handleReportClick(task)}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    报工
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Report Modal */}
      {reportModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleReportSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    报工 - {selectedTask.name} ({selectedTask.workOrder.code})
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">良品数量</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        value={reportData.quantity}
                        onChange={(e) => setReportData({ ...reportData, quantity: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">废品数量</label>
                      <input
                        type="number"
                        min="0"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        value={reportData.scrapQuantity}
                        onChange={(e) => setReportData({ ...reportData, scrapQuantity: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm">
                    提交
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setReportModalOpen(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    取消
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Execution;
