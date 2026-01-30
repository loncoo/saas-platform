import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';
import Layout from '../../components/Layout';
import Button from '../../components/ui/Button';

const WorkOrderDetail: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [workOrder, setWorkOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchWorkOrder();
    }
  }, [id]);

  const fetchWorkOrder = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenant/work-orders/${id}`);
      setWorkOrder(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch work order', error);
      alert('加载工单失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRelease = async () => {
    if (!confirm('确定要下达生产工单吗？下达后将生成生产任务。')) return;
    
    try {
      setProcessing(true);
      await api.patch(`/tenant/work-orders/${id}/status`, { status: 'RELEASED' });
      alert('工单已下达');
      fetchWorkOrder();
    } catch (error: any) {
      console.error('Release failed', error);
      alert('下达失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Layout><div className="p-8 text-center">加载中...</div></Layout>;
  if (!workOrder) return <Layout><div className="p-8 text-center">工单不存在</div></Layout>;

  return (
    <Layout title={`工单详情: ${workOrder.code}`} actions={
      <div className="flex space-x-3">
        <Link href="/workorders" className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
          返回列表
        </Link>
        {workOrder.status === 'DRAFT' && (
          <Button onClick={handleRelease} isLoading={processing}>
            下达生产
          </Button>
        )}
      </div>
    }>
      <Head>
        <title>工单详情 - {workOrder.code}</title>
      </Head>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">基本信息</h3>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">工单编号</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.code}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">状态</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${workOrder.status === 'DRAFT' ? 'bg-gray-100 text-gray-800' : 
                      workOrder.status === 'RELEASED' ? 'bg-blue-100 text-blue-800' : 
                      workOrder.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {workOrder.status}
                  </span>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">产品</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.product?.name} ({workOrder.product?.code})</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">生产数量</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.quantity}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">工艺路线</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.route?.name || '未指定'}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">BOM版本</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.bom?.version || '默认'}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">计划开始时间</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.startDate ? new Date(workOrder.startDate).toLocaleDateString() : '-'}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">截止时间</dt>
                <dd className="mt-1 text-sm text-gray-900">{workOrder.dueDate ? new Date(workOrder.dueDate).toLocaleDateString() : '-'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Tasks List */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">生产任务</h3>
          </div>
          <div className="overflow-x-auto">
            {!workOrder.tasks || workOrder.tasks.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                暂无任务。
                {workOrder.status === 'DRAFT' && " 请点击右上角'下达生产'生成任务。"}
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">序号</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">工序名称</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">工作站类型</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标准工时(秒)</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {workOrder.tasks.map((task: any) => (
                    <tr key={task.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.sequence}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.workstationType || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${task.status === 'PENDING' ? 'bg-gray-100 text-gray-800' : 
                            task.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-green-100 text-green-800'}`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{task.standardTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default WorkOrderDetail;
