import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PrismaService } from '../../../prisma/prisma.service';
import { TenantContext } from '../../../common/context/tenant.context';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async getDashboardStats() {
    const schema = TenantContext.getSchemaName() || 'public';
    const cacheKey = `analytics:${schema}:dashboard`;
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) return cached;

    const client = this.prisma.tenantClient;

    // 1. Work Order Stats
    const workOrderCounts = await client.workOrder.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    const workOrderStats = {
      total: 0,
      inProgress: 0,
      completed: 0,
      draft: 0,
      breakdown: workOrderCounts,
    };

    workOrderCounts.forEach(item => {
      workOrderStats.total += item._count.id;
      if (item.status === 'IN_PROGRESS') workOrderStats.inProgress += item._count.id;
      if (item.status === 'COMPLETED') workOrderStats.completed += item._count.id;
      if (item.status === 'DRAFT') workOrderStats.draft += item._count.id;
    });

    // 2. Financial Overview (Sales vs Purchase)
    const salesTotal = await client.salesOrder.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: { not: 'CANCELLED' }
      }
    });

    const purchaseTotal = await client.purchaseOrder.aggregate({
      _sum: {
        totalAmount: true,
      },
      where: {
        status: { not: 'CANCELLED' }
      }
    });

    // 3. Inventory Stats
    const inventoryCount = await client.inventory.count();
    
    // Low Stock Count (using Prisma's count with filter)
    // Note: Prisma doesn't easily support column comparison (quantity <= minStock) in 'where' without raw query or extensions.
    // For MVP/small datasets, we can fetch all or just filter by a fixed threshold if minStock is static, 
    // but here minStock is dynamic per row.
    // Let's use a raw query for performance or fetch items and filter in memory if dataset is small.
    // Given it's a tenant database (likely < 10k items for MVP), memory filter is acceptable but raw query is better.
    // Let's stick to a simple count of items with 0 quantity for now to avoid raw query complexity/risk.
    const outOfStockCount = await client.inventory.count({
        where: {
            quantity: {
                lte: 0
            }
        }
    });

    // 4. Recent Activities
    const recentWorkOrders = await client.workOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { product: true }
    });

    const recentSales = await client.salesOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customer: true }
    });

    // 5. Production Efficiency (Scrap Rate)
    const productionStats = await client.productionRecord.aggregate({
        _sum: {
            quantity: true,
            scrapQuantity: true
        }
    });
    const totalProduction = Number(productionStats._sum.quantity || 0);
    const totalScrap = Number(productionStats._sum.scrapQuantity || 0);
    const scrapRate = totalProduction > 0 ? (totalScrap / (totalProduction + totalScrap)) * 100 : 0;

    const result = {
      workOrders: workOrderStats,
      financials: {
        sales: Number(salesTotal._sum.totalAmount || 0),
        purchase: Number(purchaseTotal._sum.totalAmount || 0),
      },
      inventory: {
        totalItems: inventoryCount,
        outOfStock: outOfStockCount,
      },
      production: {
          totalOutput: totalProduction,
          scrapRate: scrapRate.toFixed(2)
      },
      recentActivities: {
        workOrders: recentWorkOrders,
        sales: recentSales,
      }
    };

    await this.cacheManager.set(cacheKey, result);
    return result;
  }

  async getProductionTrend() {
      const schema = TenantContext.getSchemaName() || 'public';
      const cacheKey = `analytics:${schema}:production_trend`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) return cached;

      // Get last 7 days completed work orders
      const client = this.prisma.tenantClient;
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const completed = await client.workOrder.groupBy({
          by: ['updatedAt'],
          where: {
              status: 'COMPLETED',
              updatedAt: {
                  gte: sevenDaysAgo
              }
          },
          _count: {
              id: true
          }
      });
      
      // Transform for chart
      const result = completed.map(c => ({
          date: c.updatedAt.toISOString().split('T')[0],
          count: c._count.id
      }));

      await this.cacheManager.set(cacheKey, result);
      return result;
  }

  async getFinancialTrend() {
      const schema = TenantContext.getSchemaName() || 'public';
      const cacheKey = `analytics:${schema}:financial_trend`;
      const cached = await this.cacheManager.get(cacheKey);
      if (cached) return cached;

      // Last 6 months Sales vs Purchase
      const client = this.prisma.tenantClient;
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      // Group by month is hard with Prisma standard API, usually requires raw query.
      // For MVP, let's just fetch all orders in last 6 months and aggregate in JS.
      
      const sales = await client.salesOrder.findMany({
          where: {
              createdAt: { gte: sixMonthsAgo },
              status: { not: 'CANCELLED' }
          },
          select: { createdAt: true, totalAmount: true }
      });

      const purchases = await client.purchaseOrder.findMany({
          where: {
              createdAt: { gte: sixMonthsAgo },
              status: { not: 'CANCELLED' }
          },
          select: { createdAt: true, totalAmount: true }
      });

      // Aggregate by Month (YYYY-MM)
      const map = new Map<string, { sales: number, purchase: number }>();
      
      const addToMap = (date: Date, amount: number, type: 'sales' | 'purchase') => {
          const key = date.toISOString().slice(0, 7); // YYYY-MM
          if (!map.has(key)) map.set(key, { sales: 0, purchase: 0 });
          const entry = map.get(key)!;
          entry[type] += Number(amount);
      };

      sales.forEach(s => addToMap(s.createdAt, Number(s.totalAmount), 'sales'));
      purchases.forEach(p => addToMap(p.createdAt, Number(p.totalAmount), 'purchase'));

      const result = Array.from(map.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([date, stats]) => ({
              date,
              sales: stats.sales,
              purchase: stats.purchase
          }));

      await this.cacheManager.set(cacheKey, result);
      return result;
  }
}
