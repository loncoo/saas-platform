import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../../lib/api';
import Layout from '../../../components/Layout';

interface Role {
  id: string;
  name: string;
  description?: string;
}

interface User {
  id: string;
  username: string;
  name?: string;
  email: string;
  employeeId?: string;
  status: string;
  roles?: {
      roleId: string;
      role: Role;
  }[];
}

const EditUser: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<Set<string>>(new Set());
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employeeId: '',
    status: 'ACTIVE',
  });

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch user and all roles in parallel
      const [userRes, rolesRes] = await Promise.all([
          api.get(`/tenant/users/${id}`),
          api.get('/tenant/roles')
      ]);

      const userData = userRes.data.data || userRes.data;
      setUser(userData);
      setFormData({
          name: userData.name || '',
          email: userData.email || '',
          employeeId: userData.employeeId || '',
          status: userData.status || 'ACTIVE',
      });

      // Initialize selected roles
      const initialSelected = new Set<string>();
      if (userData.roles) {
          userData.roles.forEach((r: any) => {
              initialSelected.add(r.roleId);
          });
      }
      setSelectedRoleIds(initialSelected);

      setAllRoles(rolesRes.data.data || rolesRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
      alert('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleRole = (roleId: string) => {
    const newSelected = new Set(selectedRoleIds);
    if (newSelected.has(roleId)) {
      newSelected.delete(roleId);
    } else {
      newSelected.add(roleId);
    }
    setSelectedRoleIds(newSelected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      
      // Update basic info
      await api.patch(`/tenant/users/${id}`, formData);

      // Update roles
      await api.post(`/tenant/users/${id}/assign-roles`, {
          roleIds: Array.from(selectedRoleIds)
      });

      alert('用户更新成功');
      router.push('/settings/users');
    } catch (error) {
      console.error('Failed to update user', error);
      alert('更新失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Layout title="编辑用户"><div className="p-8 text-center">加载中...</div></Layout>;

  return (
    <Layout title={`编辑用户 - ${user?.username}`}>
      <Head>
        <title>编辑用户 - 智能工单平台</title>
      </Head>

      <div className="max-w-4xl mx-auto space-y-6">
        <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 mb-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">基本信息</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                    <label className="block text-sm font-medium text-gray-700">用户名</label>
                    <input
                        type="text"
                        disabled
                        value={user?.username || ''}
                        className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-500 sm:text-sm"
                    />
                    </div>

                    <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">姓名</label>
                    <input
                        type="text"
                        name="name"
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    </div>

                    <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">邮箱</label>
                    <input
                        type="email"
                        name="email"
                        id="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                    </div>

                    <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">状态</label>
                    <select
                        name="status"
                        id="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    >
                        <option value="ACTIVE">启用</option>
                        <option value="INACTIVE">禁用</option>
                        <option value="SUSPENDED">停用</option>
                    </select>
                    </div>
                </div>
            </div>

            {/* Role Assignment */}
            <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-100 mb-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4 border-b pb-2">角色分配</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allRoles.map((role) => (
                        <div key={role.id} className={`flex items-start p-3 border rounded-md cursor-pointer transition-colors ${selectedRoleIds.has(role.id) ? 'bg-primary-50 border-primary-200' : 'hover:bg-gray-50'}`} onClick={() => handleToggleRole(role.id)}>
                            <div className="flex items-center h-5">
                                <input
                                    id={`role-${role.id}`}
                                    type="checkbox"
                                    checked={selectedRoleIds.has(role.id)}
                                    onChange={() => handleToggleRole(role.id)}
                                    className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                            <div className="ml-3 text-sm">
                                <label htmlFor={`role-${role.id}`} className="font-medium text-gray-700 cursor-pointer">
                                    {role.name}
                                </label>
                                <p className="text-gray-500 text-xs mt-1">{role.description || '无描述'}</p>
                            </div>
                        </div>
                    ))}
                    {allRoles.length === 0 && <p className="text-gray-500 text-sm">暂无角色可用，请先在角色管理中创建角色。</p>}
                </div>
            </div>

            <div className="flex justify-end space-x-3">
                <Link href="/settings/users" className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                    取消
                </Link>
                <button
                    type="submit"
                    disabled={saving}
                    className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 ${
                    saving ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                >
                    {saving ? '保存中...' : '保存更改'}
                </button>
            </div>
        </form>
      </div>
    </Layout>
  );
};

export default EditUser;
