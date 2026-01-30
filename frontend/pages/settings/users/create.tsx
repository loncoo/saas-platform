import React, { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import api from '../../../lib/api';
import Layout from '../../../components/Layout';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

const CreateUser: NextPage = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    employeeId: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      // 注意：这里没有设置密码，实际业务中应该有设置初始密码或发送邀请邮件的逻辑
      // 暂时传递一个默认密码或由后端处理
      await api.post('/tenant/users', {
        ...formData,
        passwordHash: 'default_password_hash', // 临时处理
      });
      router.push('/settings/users');
    } catch (error) {
      console.error('Failed to create user', error);
      alert('创建用户失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="新增用户">
      <Head>
        <title>新增用户 - 智能工单平台</title>
      </Head>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-6 border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
                label="用户名"
                name="username"
                required
                value={formData.username}
                onChange={handleChange}
            />

            <Input
                label="姓名"
                name="name"
                value={formData.name}
                onChange={handleChange}
            />

            <Input
                label="邮箱"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
            />

            <Input
                label="员工编号"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleChange}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Link href="/settings/users">
                <Button variant="outline" type="button">取消</Button>
            </Link>
            <Button type="submit" isLoading={loading}>
                {loading ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateUser;
