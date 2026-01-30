"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let AnalyticsService = class AnalyticsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats() {
        const client = this.prisma.tenantClient;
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
            if (item.status === 'IN_PROGRESS')
                workOrderStats.inProgress += item._count.id;
            if (item.status === 'COMPLETED')
                workOrderStats.completed += item._count.id;
            if (item.status === 'DRAFT')
                workOrderStats.draft += item._count.id;
        });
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
        const inventoryCount = await client.inventory.count();
        const lowStockCount = await client.inventory.count({
            where: {
                quantity: {
                    lte: 10
                }
            }
        });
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
                lowStock: lowStockCount,
            },
            recentActivities: {
                workOrders: recentWorkOrders,
                sales: recentSales,
            }
        };
    }
    async getProductionTrend() {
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
        return completed.map(c => ({
            date: c.updatedAt.toISOString().split('T')[0],
            count: c._count.id
        }));
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map