import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../lib/api';
import Layout from '../../components/Layout';
import Button from '../../components/ui/Button';

const SalesOrderDetail: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/tenant/sales-orders/${id}`);
      setOrder(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch order', error);
      alert('加载销售单失败');
    } finally {
      setLoading(false);
    }
  };

  const handleShip = async () => {
    if (!confirm('确认发货？这将自动扣减库存。')) return;
    
    try {
      setProcessing(true);
      await api.patch(`/tenant/sales-orders/${id}/status`, { status: 'SHIPPED' });
      alert('发货成功，库存已更新');
      fetchOrder();
    } catch (error: any) {
      console.error('Shipment failed', error);
      alert('发货失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <Layout><div className="p-8 text-center">加载中...</div></Layout>;
  if (!order) return <Layout><div className="p-8 text-center">销售单不存在</div></Layout>;

  return (
    <Layout title={`销售单详情: ${order.code}`} actions={
      <div className="flex space-x-3">
        <Link href="/sales" className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
          返回列表
        </Link>
        {order.status === 'CONFIRMED' || order.status === 'DRAFT' ? (
          <Button onClick={handleShip} isLoading={processing}>
            确认发货
          </Button>
        ) : null}
      </div>
    }>
      <Head>
        <title>销售单详情 - {order.code}</title>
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
                <dt className="text-sm font-medium text-gray-500">销售单号</dt>
                <dd className="mt-1 text-sm text-gray-900">{order.code}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">状态</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                    ${order.status === 'DRAFT' ? 'bg-gray-100 text-gray-800' : 
                      order.status === 'CONFIRMED' ? 'bg-blue-100 text-blue-800' : 
                      order.status === 'SHIPPED' ? 'bg-yellow-100 text-yellow-800' : 
                      order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {order.status}
                  </span>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">客户</dt>
                <dd className="mt-1 text-sm text-gray-900">{order.customer?.name}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">总金额</dt>
                <dd className="mt-1 text-sm font-bold text-gray-900">¥{Number(order.totalAmount).toFixed(2)}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">下单日期</dt>
                <dd className="mt-1 text-sm text-gray-900">{new Date(order.orderDate).toLocaleDateString()}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">交货日期</dt>
                <dd className="mt-1 text-sm text-gray-900">{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : '-'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Items List */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h3 className="text-lg leading-6 font-medium text-gray-900">销售明细</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品名称</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品编码</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">销售数量</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">单价</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">小计</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {order.items.map((item: any) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.product?.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.product?.code}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.quantity}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">¥{Number(item.unitPrice).toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">¥{Number(item.totalPrice).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SalesOrderDetail;
