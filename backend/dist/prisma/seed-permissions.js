"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const tenant_client_1 = require("../src/generated/tenant-client");
const dotenv = require("dotenv");
dotenv.config();
const prisma = new client_1.PrismaClient();
const tenantClient = new tenant_client_1.PrismaClient();
async function main() {
    console.log('Start seeding permissions...');
    const permissions = [
        { code: 'user:create', name: '创建用户', module: '用户管理' },
        { code: 'user:read', name: '查看用户', module: '用户管理' },
        { code: 'user:update', name: '编辑用户', module: '用户管理' },
        { code: 'user:delete', name: '删除用户', module: '用户管理' },
        { code: 'role:create', name: '创建角色', module: '角色管理' },
        { code: 'role:read', name: '查看角色', module: '角色管理' },
        { code: 'role:update', name: '编辑角色', module: '角色管理' },
        { code: 'role:delete', name: '删除角色', module: '角色管理' },
        { code: 'product:create', name: '创建产品', module: '产品管理' },
        { code: 'product:read', name: '查看产品', module: '产品管理' },
        { code: 'product:update', name: '编辑产品', module: '产品管理' },
        { code: 'product:delete', name: '删除产品', module: '产品管理' },
        { code: 'bom:manage', name: 'BOM管理', module: '产品管理' },
        { code: 'workorder:create', name: '创建工单', module: '生产管理' },
        { code: 'workorder:read', name: '查看工单', module: '生产管理' },
        { code: 'workorder:update', name: '编辑工单', module: '生产管理' },
        { code: 'workorder:delete', name: '删除工单', module: '生产管理' },
        { code: 'plan:manage', name: '生产计划', module: '生产管理' },
        { code: 'execution:report', name: '生产报工', module: '生产管理' },
        { code: 'inventory:read', name: '查看库存', module: '库存管理' },
        { code: 'inventory:transaction', name: '出入库操作', module: '库存管理' },
        { code: 'warehouse:manage', name: '仓库管理', module: '库存管理' },
        { code: 'purchase:create', name: '创建采购', module: '供应链管理' },
        { code: 'purchase:read', name: '查看采购', module: '供应链管理' },
        { code: 'sales:create', name: '创建销售', module: '供应链管理' },
        { code: 'sales:read', name: '查看销售', module: '供应链管理' },
        { code: 'supplier:manage', name: '供应商管理', module: '供应链管理' },
        { code: 'customer:manage', name: '客户管理', module: '供应链管理' },
    ];
    for (const p of permissions) {
        const existing = await tenantClient.permission.findUnique({ where: { code: p.code } });
        if (!existing) {
            await tenantClient.permission.create({ data: p });
        }
    }
    console.log('Created Permissions');
    let adminRole = await tenantClient.role.findUnique({ where: { name: 'Admin' } });
    if (!adminRole) {
        adminRole = await tenantClient.role.create({
            data: {
                name: 'Admin',
                description: '系统管理员',
                isSystem: true
            }
        });
    }
    else {
        console.log('Admin role already exists');
    }
    const allPerms = await tenantClient.permission.findMany();
    for (const p of allPerms) {
        const link = await tenantClient.rolePermission.findUnique({
            where: {
                roleId_permissionId: {
                    roleId: adminRole.id,
                    permissionId: p.id
                }
            }
        });
        if (!link) {
            await tenantClient.rolePermission.create({
                data: {
                    roleId: adminRole.id,
                    permissionId: p.id
                }
            });
        }
    }
    console.log('Assigned permissions to Admin role');
    const tenantUser = await tenantClient.user.findUnique({ where: { username: 'admin' } });
    if (tenantUser) {
        const userRoleLink = await tenantClient.userRole.findUnique({
            where: {
                userId_roleId: {
                    userId: tenantUser.id,
                    roleId: adminRole.id
                }
            }
        });
        if (!userRoleLink) {
            await tenantClient.userRole.create({
                data: {
                    userId: tenantUser.id,
                    roleId: adminRole.id
                }
            });
            console.log('Assigned Admin role to User admin');
        }
        else {
            console.log('User admin already has Admin role');
        }
    }
    else {
        console.log('User admin not found in tenant DB, skipping role assignment');
    }
    console.log('Permissions seeding finished.');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
    await tenantClient.$disconnect();
});
//# sourceMappingURL=seed-permissions.js.map