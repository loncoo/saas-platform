import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../../../lib/api';
import Layout from '../../../../components/Layout';

interface Permission {
  id: string;
  code: string;
  name: string;
  module: string;
  description?: string;
}

interface Role {
  id: string;
  name: string;
  permissions: {
    permissionId: string;
    permission: Permission;
  }[];
}

const RolePermissions: NextPage = () => {
  const router = useRouter();
  const { id } = router.query;
  const [role, setRole] = useState<Role | null>(null);
  const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch role details
      const roleRes = await api.get(`/tenant/roles/${id}`);
      const roleData = roleRes.data.data || roleRes.data;
      setRole(roleData);

      // Initialize selected permissions
      const initialSelected = new Set<string>();
      if (roleData.permissions) {
        roleData.permissions.forEach((p: any) => {
           // Check structure: sometimes it's direct permission list or pivot table
           // Based on controller: permissions: { permission: true }
           if (p.permissionId) initialSelected.add(p.permissionId);
           else if (p.id) initialSelected.add(p.id);
        });
      }
      setSelectedPermissionIds(initialSelected);

      // Fetch all available permissions
      try {
          const permRes = await api.get('/tenant/permissions');
          const perms = permRes.data.data || permRes.data;
          setAllPermissions(Array.isArray(perms) ? perms : []);
      } catch (e) {
          console.error('Failed to fetch permissions from API', e);
          // Fallback only if API fails hard
          setAllPermissions([]);
      }

    } catch (error) {
      console.error('Failed to fetch data', error);
      alert('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (permissionId: string) => {
    const newSelected = new Set(selectedPermissionIds);
    if (newSelected.has(permissionId)) {
      newSelected.delete(permissionId);
    } else {
      newSelected.add(permissionId);
    }
    setSelectedPermissionIds(newSelected);
  };

  const handleSelectAll = (module: string) => {
      const modulePerms = allPermissions.filter(p => p.module === module);
      const allSelected = modulePerms.every(p => selectedPermissionIds.has(p.id));
      
      const newSelected = new Set(selectedPermissionIds);
      modulePerms.forEach(p => {
          if (allSelected) {
              newSelected.delete(p.id);
          } else {
              newSelected.add(p.id);
          }
      });
      setSelectedPermissionIds(newSelected);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await api.post(`/tenant/roles/${id}/assign-permissions`, {
        permissionIds: Array.from(selectedPermissionIds),
      });
      alert('权限配置已保存');
      router.push('/settings/roles');
    } catch (error) {
      console.error('Failed to save permissions', error);
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  // Group permissions by module
  const groupedPermissions = allPermissions.reduce((acc, perm) => {
    if (!acc[perm.module]) {
      acc[perm.module] = [];
    }
    acc[perm.module].push(perm);
    return acc;
  }, {} as Record<string, Permission[]>);

  return (
    <Layout title={`配置权限 - ${role?.name || '...'}`}>
      <Head>
        <title>配置权限 - 智能工单平台</title>
      </Head>

      <div className="bg-white rounded-lg shadow-sm p-6">
        {loading ? (
          <div className="text-center py-10">加载中...</div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
              <div>
                <h2 className="text-lg font-medium text-gray-900">角色: {role?.name}</h2>
                <p className="text-sm text-gray-500 mt-1">请勾选该角色需要的操作权限</p>
              </div>
              <div className="space-x-3">
                <Link href="/settings/roles" className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50">
                  取消
                </Link>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-50"
                >
                  {saving ? '保存中...' : '保存配置'}
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {Object.entries(groupedPermissions).map(([module, perms]) => (
                <div key={module} className="border rounded-md overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b flex justify-between items-center">
                    <h3 className="text-sm font-bold text-gray-700">{module}</h3>
                    <button 
                        onClick={() => handleSelectAll(module)}
                        className="text-xs text-primary-600 hover:text-primary-800"
                    >
                        {perms.every(p => selectedPermissionIds.has(p.id)) ? '取消全选' : '全选'}
                    </button>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {perms.map((perm) => (
                      <div key={perm.id} className="flex items-start">
                        <div className="flex items-center h-5">
                          <input
                            id={`perm-${perm.id}`}
                            type="checkbox"
                            checked={selectedPermissionIds.has(perm.id)}
                            onChange={() => handleTogglePermission(perm.id)}
                            className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300 rounded"
                          />
                        </div>
                        <div className="ml-3 text-sm">
                          <label htmlFor={`perm-${perm.id}`} className="font-medium text-gray-700">
                            {perm.name}
                          </label>
                          <p className="text-gray-500 text-xs">{perm.code}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default RolePermissions;
