import { PrismaClient } from '@prisma/client';
// @ts-ignore
import { PrismaClient as TenantClient } from '@prisma/tenant-client';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();
// We will instantiate TenantClient dynamically or just reuse the connection string if same DB
// Since we are in the same monorepo and using schema mapping, we might need to handle the schema logic.
// However, the TenantClient is generated with `output` path. 
// For simplicity in seeding, we assume single DB and schema switching or just use the TenantClient directly if it supports it.
// Actually, our `PrismaService` handles the `tenantClient` connection.
// Here we will just use the `TenantClient` directly but we need to ensure the schema is set or we rely on the `search_path`.

const tenantClient = new TenantClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create Tenant (Platform Level)
  // Check if tenant exists
  const tenantName = 'Demo Tenant';
  const tenantCode = 'demo';
  const schemaName = 'tenant_demo';

  let tenant = await prisma.tenant.findUnique({
    where: { code: tenantCode },
  });

  if (!tenant) {
    tenant = await prisma.tenant.create({
      data: {
        name: tenantName,
        code: tenantCode,
        schema_name: schemaName,
        status: 'ACTIVE',
      },
    });
    console.log(`Created tenant: ${tenant.name}`);
  } else {
    console.log(`Tenant ${tenant.name} already exists.`);
  }

  // 2. Create Admin User (Platform Level)
  const adminEmail = 'admin@demo.com';
  const adminPassword = 'password123'; // In real app, hash this!

  // Hash password (using simple hash for demo or import bcrypt)
  // For now, let's assume the auth service handles hashing or we store plain text in seed (NOT RECOMMENDED for prod)
  // But wait, our Auth service compares hash.
  // Let's use a known hash or just simple string if dev mode allows.
  // We need to match what AuthService expects. 
  // Let's use the AuthService logic: bcrypt.
  // Since we don't want to import bcrypt here to avoid dependencies in seed script unless necessary.
  // Let's try to require it.
  let passwordHash = adminPassword;
  try {
      const bcrypt = require('bcrypt');
      passwordHash = await bcrypt.hash(adminPassword, 10);
  } catch (e) {
      console.warn('bcrypt not found, storing plain password (dev only)');
  }

  let user = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: adminEmail,
        password: passwordHash, 
        tenantId: tenant.id,
      },
    });
    console.log(`Created admin user: ${user.email}`);
  } else {
    // Update password to ensure we know it
    await prisma.user.update({
        where: { email: adminEmail },
        data: { password: passwordHash }
    });
    console.log(`User ${user.email} updated.`);
  }

  // ---------------------------------------------------------
  // Tenant Level Seeding (Using TenantClient)
  // ---------------------------------------------------------
  // IMPORTANT: For PostgreSQL schemas, we usually need to set the search_path.
  // Prisma doesn't natively switch search_path easily in a single client instance without raw queries or URL modification.
  // But our `TenantClient` generated from `tenant.schema.prisma` is mapped to specific tables like `products`, `work_orders`.
  // If we are using a single DB with schemas, we must ensure the `TenantClient` connects to the correct schema.
  // In `PrismaService`, we likely use `$executeRaw('SET search_path = ...')`.
  // Here we will try to do the same.

  // Set search path to the tenant schema
  // Note: We might need to create the schema first if it doesn't exist, but usually migration does that.
  // Since we ran `migrate dev`, it likely created tables in `public` or specified schema.
  // Wait, `tenant.schema.prisma` has `@@map("products")` but no `@@schema`.
  // If `schema.prisma` has `@@map("tenants")`, and we are using the SAME database URL.
  // By default, everything goes to `public` schema unless we configured Multi-Schema.
  // Our `schema.prisma` comment said `// schemas = ["public"] // Remove explicit schemas`.
  // So likely everything is in `public` schema for this MVP unless we implemented the schema switching logic.
  // Let's assume everything is in the default schema for now to keep it simple and working.

  // 3. Departments
  const dept1 = await tenantClient.department.create({
    data: { name: '生产部' }
  });
  const dept2 = await tenantClient.department.create({
    data: { name: '质检部' }
  });
  const dept3 = await tenantClient.department.create({
    data: { name: '仓库部' }
  });
  console.log('Created departments');

  // 4. Employees
  let emp1 = await tenantClient.employee.findUnique({ where: { code: 'E001' } });
  if (!emp1) {
    emp1 = await tenantClient.employee.create({
      data: {
          code: 'E001',
          name: '张三',
          departmentId: dept1.id,
          jobTitle: '生产主管'
      }
    });
    console.log('Created employees');
  }

  // 5. Workstations
  let ws1 = await tenantClient.workstation.findUnique({ where: { code: 'WS-001' } });
  if (!ws1) {
    ws1 = await tenantClient.workstation.create({
      data: {
          code: 'WS-001',
          name: 'CNC加工中心-A',
          departmentId: dept1.id,
          status: 'ACTIVE'
      }
    });
  }

  let ws2 = await tenantClient.workstation.findUnique({ where: { code: 'WS-002' } });
  if (!ws2) {
    ws2 = await tenantClient.workstation.create({
      data: {
          code: 'WS-002',
          name: '装配台-B',
          departmentId: dept1.id,
          status: 'ACTIVE'
      }
    });
    console.log('Created workstations');
  }

  // 6. Products
  let prod1 = await tenantClient.product.findUnique({ where: { code: 'P-1001' } });
  if (!prod1) {
    prod1 = await tenantClient.product.create({
      data: {
          code: 'P-1001',
          name: '智能控制器',
          description: '工业级智能控制单元'
      }
    });
  }
  
  let prod2 = await tenantClient.product.findUnique({ where: { code: 'M-2001' } });
  if (!prod2) {
    prod2 = await tenantClient.product.create({
      data: {
          code: 'M-2001',
          name: '金属外壳',
          description: '铝合金CNC加工外壳'
      }
    });
  }

  let prod3 = await tenantClient.product.findUnique({ where: { code: 'M-2002' } });
  if (!prod3) {
    prod3 = await tenantClient.product.create({
      data: {
          code: 'M-2002',
          name: 'PCB主板',
          description: '核心电路板'
      }
    });
    console.log('Created products');
  }

  // 7. BOM (Product 1 made of 2 and 3)
  // Need to find existing first
  // Assuming if prod1 exists, BOM might exist.
  // Prisma doesn't have easy findUnique for BOM unless by ID.
  // But we can check count.
  const bomCount = await tenantClient.bom.count({ where: { productId: prod1.id } });
  let bom;
  if (bomCount === 0) {
    bom = await tenantClient.bom.create({
      data: {
          productId: prod1.id,
          version: 'V1.0',
          status: 'ACTIVE',
          isDefault: true,
          items: {
              create: [
                  { itemId: prod2.id, quantity: 1, unit: 'pcs' },
                  { itemId: prod3.id, quantity: 1, unit: 'pcs' }
              ]
          }
      }
    });
    console.log('Created BOM');
  } else {
    bom = await tenantClient.bom.findFirst({ where: { productId: prod1.id } });
  }

  // 8. Process Route
  let route = await tenantClient.processRoute.findUnique({ where: { code: 'PR-1001' } });
  if (!route) {
    route = await tenantClient.processRoute.create({
      data: {
          productId: prod1.id,
          code: 'PR-1001',
          name: '控制器装配流程',
          status: 'ACTIVE',
          isDefault: true,
          nodes: {
              create: [
                  { sequence: 10, name: '外壳加工', workstationId: ws1.id, standardTime: 1200 },
                  { sequence: 20, name: '总装', workstationId: ws2.id, standardTime: 600 }
              ]
          }
      }
    });
    console.log('Created Process Route');
  }

  // 9. Customers & Suppliers
  let cust1 = await tenantClient.customer.findUnique({ where: { code: 'C-001' } });
  if (!cust1) {
    cust1 = await tenantClient.customer.create({
      data: {
          code: 'C-001',
          name: '未来科技有限公司',
          contactPerson: '李经理',
          phone: '13800138000'
      }
    });
  }

  let supp1 = await tenantClient.supplier.findUnique({ where: { code: 'S-001' } });
  if (!supp1) {
    supp1 = await tenantClient.supplier.create({
      data: {
          code: 'S-001',
          name: '优质电子元件厂',
          type: 'RAW_MATERIAL'
      }
    });
    console.log('Created Customer & Supplier');
  } else {
    console.log('Supplier already exists');
  }

  // 10. Warehouses & Inventory
  let wh1 = await tenantClient.warehouse.findUnique({ where: { code: 'WH-MAIN' } });
  if (!wh1) {
    wh1 = await tenantClient.warehouse.create({
      data: {
          code: 'WH-MAIN',
          name: '主仓库',
          status: 'ACTIVE'
      }
    });
    
    // Initial Stock (only if warehouse just created)
    await tenantClient.inventory.create({
        data: {
            warehouseId: wh1.id,
            productId: prod2.id,
            quantity: 100,
            minStock: 20
        }
    });
    await tenantClient.inventory.create({
        data: {
            warehouseId: wh1.id,
            productId: prod3.id,
            quantity: 200,
            minStock: 50
        }
    });
    console.log('Created Inventory');
  }

  // 11. Create a Work Order
  let wo = await tenantClient.workOrder.findUnique({ where: { code: 'WO-20240130-001' } });
  if (!wo) {
    await tenantClient.workOrder.create({
      data: {
          code: 'WO-20240130-001',
          productId: prod1.id,
          bomId: bom.id,
          routeId: route.id,
          quantity: 50,
          status: 'IN_PROGRESS',
          startDate: new Date(),
          dueDate: new Date(new Date().setDate(new Date().getDate() + 7)),
          tasks: {
              create: [
                  {
                      sequence: 10,
                      name: '外壳加工',
                      workstationId: ws1.id,
                      status: 'COMPLETED',
                      standardTime: 1200
                  },
                  {
                      sequence: 20,
                      name: '总装',
                      workstationId: ws2.id,
                      status: 'IN_PROGRESS',
                      standardTime: 600
                  }
              ]
          }
      }
    });
    console.log('Created Work Order');
  }

  // 12. Create Sales Order
  let so = await tenantClient.salesOrder.findUnique({ where: { code: 'SO-20240130-001' } });
  if (!so) {
    await tenantClient.salesOrder.create({
      data: {
          code: 'SO-20240130-001',
          customerId: cust1.id,
          status: 'CONFIRMED',
          totalAmount: 50000,
          items: {
              create: [
                  { productId: prod1.id, quantity: 10, unitPrice: 5000, totalPrice: 50000 }
              ]
          }
      }
    });
    console.log('Created Sales Order');
  }

  // 13. Create Permissions & Roles
  const permissions = [
    // User & Role
    { code: 'user:create', name: '创建用户', module: '用户管理' },
    { code: 'user:read', name: '查看用户', module: '用户管理' },
    { code: 'user:update', name: '编辑用户', module: '用户管理' },
    { code: 'user:delete', name: '删除用户', module: '用户管理' },
    { code: 'role:create', name: '创建角色', module: '角色管理' },
    { code: 'role:read', name: '查看角色', module: '角色管理' },
    { code: 'role:update', name: '编辑角色', module: '角色管理' },
    { code: 'role:delete', name: '删除角色', module: '角色管理' },
    // Product & BOM
    { code: 'product:create', name: '创建产品', module: '产品管理' },
    { code: 'product:read', name: '查看产品', module: '产品管理' },
    { code: 'product:update', name: '编辑产品', module: '产品管理' },
    { code: 'product:delete', name: '删除产品', module: '产品管理' },
    { code: 'bom:manage', name: 'BOM管理', module: '产品管理' },
    // Production
    { code: 'workorder:create', name: '创建工单', module: '生产管理' },
    { code: 'workorder:read', name: '查看工单', module: '生产管理' },
    { code: 'workorder:update', name: '编辑工单', module: '生产管理' },
    { code: 'workorder:delete', name: '删除工单', module: '生产管理' },
    { code: 'plan:manage', name: '生产计划', module: '生产管理' },
    { code: 'execution:report', name: '生产报工', module: '生产管理' },
    // Inventory
    { code: 'inventory:read', name: '查看库存', module: '库存管理' },
    { code: 'inventory:transaction', name: '出入库操作', module: '库存管理' },
    { code: 'warehouse:manage', name: '仓库管理', module: '库存管理' },
    // Purchase & Sales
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

  // Create Admin Role and Assign All Permissions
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

  // Assign all perms to Admin
  const allPerms = await tenantClient.permission.findMany();
  for (const p of allPerms) {
      // Check if linked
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

  // Assign Admin Role to User
  // Assuming 'user' from above is the tenant admin
  // Since we created 'user' in public schema, we need to find the tenant-level Employee or User link?
  // Our Tenant Schema has a User table too (which mirrors or links to public User).
  // The seed script created 'user' in PUBLIC schema.
  // We need to create a USER in TENANT schema for this to work with `nest-keycloak-connect` or our custom auth.
  // Let's create a tenant user for 'admin'
  
  let tenantUser = await tenantClient.user.findUnique({ where: { username: 'admin' } });
  if (!tenantUser) {
      tenantUser = await tenantClient.user.create({
          data: {
              username: 'admin',
              email: 'admin@demo.com',
              name: 'Admin User',
              status: 'ACTIVE'
          }
      });
  }

  // Assign Role to Tenant User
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
  }
  console.log('Assigned Admin role to Tenant User');

  console.log('Seeding finished.');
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
