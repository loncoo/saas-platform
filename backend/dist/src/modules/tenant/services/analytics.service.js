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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const prisma_service_1 = require("../../../prisma/prisma.service");
const tenant_context_1 = require("../../../common/context/tenant.context");
let AnalyticsService = class AnalyticsService {
    constructor(prisma, cacheManager) {
        this.prisma = prisma;
        this.cacheManager = cacheManager;
    }
    async getDashboardStats() {
        const schema = tenant_context_1.TenantContext.getSchemaName() || 'public';
        const cacheKey = `analytics:${schema}:dashboard`;
        const cached = await this.cacheManager.get(cacheKey);
        if (cached)
            return cached;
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
        const outOfStockCount = await client.inventory.count({
            where: {
                quantity: {
                    lte: 0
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
        const schema = tenant_context_1.TenantContext.getSchemaName() || 'public';
        const cacheKey = `analytics:${schema}:production_trend`;
        const cached = await this.cacheManager.get(cacheKey);
        if (cached)
            return cached;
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
        const result = completed.map(c => ({
            date: c.updatedAt.toISOString().split('T')[0],
            count: c._count.id
        }));
        await this.cacheManager.set(cacheKey, result);
        return result;
    }
    async getFinancialTrend() {
        const schema = tenant_context_1.TenantContext.getSchemaName() || 'public';
        const cacheKey = `analytics:${schema}:financial_trend`;
        const cached = await this.cacheManager.get(cacheKey);
        if (cached)
            return cached;
        const client = this.prisma.tenantClient;
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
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
        const map = new Map();
        const addToMap = (date, amount, type) => {
            const key = date.toISOString().slice(0, 7);
            if (!map.has(key))
                map.set(key, { sales: 0, purchase: 0 });
            const entry = map.get(key);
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
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, Object])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map