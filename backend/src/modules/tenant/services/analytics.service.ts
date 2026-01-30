import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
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
    // Assuming we don't have cost in inventory yet, just count items
    const lowStockCount = await client.inventory.count({
        where: {
            quantity: {
                lte: 10 // Threshold hardcoded for now or use minStock if available
            }
        }
    });
    
    // Better: use database level comparison if possible, or fetch and filter.
    // Prisma doesn't support field comparison in where clause easily without raw query.
    // Let's iterate or just count basic stats.
    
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

    return {
      workOrders: workOrderStats,
      financials: {
        sales: Number(salesTotal._sum.totalAmount || 0),
        purchase: Number(purchaseTotal._sum.totalAmount || 0),
      },
      inventory: {
        totalItems: inventoryCount,
        lowStock: lowStockCount, // Approximation
      },
      recentActivities: {
        workOrders: recentWorkOrders,
        sales: recentSales,
      }
    };
  }

  async getProductionTrend() {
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
      return completed.map(c => ({
          date: c.updatedAt.toISOString().split('T')[0],
          count: c._count.id
      }));
  }
}
